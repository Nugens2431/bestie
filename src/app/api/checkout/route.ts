import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { computeTotals } from "@/lib/pricing";
import { razorpay } from "@/lib/razorpay";
import { INDIAN_STATES } from "@/lib/constants";

const schema = z.object({
  items: z
    .array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(20), size: z.string().max(20).optional(), color: z.string().max(40).optional() }))
    .min(1)
    .max(50),
  customer: z.object({
    name: z.string().trim().min(2).max(80),
    email: z.email().max(120),
    phone: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
    line1: z.string().trim().min(3).max(200),
    line2: z.string().trim().max(200).optional().or(z.literal("")),
    city: z.string().trim().min(2).max(80),
    state: z.enum(INDIAN_STATES),
    pincode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit pincode"),
    notes: z.string().trim().max(500).optional().or(z.literal("")),
  }),
  saveAddress: z.boolean().optional(),
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid checkout details" }, { status: 400 });
  const { items, customer, saveAddress } = parsed.data;
  const session = await auth();

  const products = await prisma.product.findMany({ where: { id: { in: items.map((i) => i.productId) }, active: true } });
  const byId = new Map(products.map((p) => [p.id, p]));

  const qtyByProduct = new Map<string, number>();
  for (const i of items) qtyByProduct.set(i.productId, (qtyByProduct.get(i.productId) ?? 0) + i.quantity);
  for (const [id, qty] of qtyByProduct) {
    const p = byId.get(id);
    if (!p) return NextResponse.json({ error: "A product in your bag is no longer available. Please refresh your bag." }, { status: 409 });
    if (p.stock < qty) return NextResponse.json({ error: `Only ${p.stock} left of “${p.name}”. Please update your bag.` }, { status: 409 });
  }

  const lines = items.map((i) => {
    const p = byId.get(i.productId)!;
    return { productId: p.id, name: p.name, image: p.images[0] ?? null, price: p.price, quantity: i.quantity, size: i.size || null, color: i.color || null };
  });
  const totals = computeTotals(lines, customer.state);

  const order = await prisma.order.create({
    data: {
      userId: session?.user?.id ?? null,
      customerName: customer.name,
      email: customer.email.toLowerCase(),
      phone: customer.phone,
      line1: customer.line1,
      line2: customer.line2 || null,
      city: customer.city,
      state: customer.state,
      pincode: customer.pincode,
      notes: customer.notes || null,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shipping: totals.shipping,
      total: totals.total,
      paymentMethod: "ONLINE",
      items: { create: lines },
    },
  });

  if (session?.user?.id && saveAddress) {
    const count = await prisma.address.count({ where: { userId: session.user.id } });
    await prisma.address
      .create({
        data: {
          userId: session.user.id, fullName: customer.name, phone: customer.phone, line1: customer.line1, line2: customer.line2 || null,
          city: customer.city, state: customer.state, pincode: customer.pincode, isDefault: count === 0,
        },
      })
      .catch(() => null);
  }

  try {
    const rp = await razorpay().orders.create({ amount: totals.total * 100, currency: "INR", receipt: `BST${order.orderNumber}`, notes: { orderId: order.id } });
    await prisma.order.update({ where: { id: order.id }, data: { razorpayOrderId: rp.id } });
    return NextResponse.json({
      orderId: order.id,
      razorpay: { key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, orderId: rp.id, amount: rp.amount, currency: "INR" },
      prefill: { name: customer.name, email: customer.email, contact: customer.phone },
    });
  } catch (e) {
    console.error("[checkout] razorpay", e);
    await prisma.order.update({ where: { id: order.id }, data: { status: "CANCELLED", paymentStatus: "FAILED" } });
    return NextResponse.json({ error: "Payment is temporarily unavailable. Please try again in a few minutes or WhatsApp us on 090433 03022." }, { status: 502 });
  }
}
