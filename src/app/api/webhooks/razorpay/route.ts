import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { finaliseOrder } from "@/lib/orders";

// Fallback if the customer closes the tab before /verify runs.
// Razorpay dashboard → Webhooks → URL /api/webhooks/razorpay, events: payment.captured, payment.failed
export async function POST(req: Request) {
  const body = await req.text();
  const sig = req.headers.get("x-razorpay-signature") || "";
  if (!verifyWebhookSignature(body, sig)) return NextResponse.json({ error: "bad signature" }, { status: 400 });

  const event = JSON.parse(body) as { event: string; payload?: { payment?: { entity?: { id: string; order_id: string } } } };
  const payment = event.payload?.payment?.entity;
  if (!payment?.order_id) return NextResponse.json({ ok: true });

  const order = await prisma.order.findUnique({ where: { razorpayOrderId: payment.order_id } });
  if (!order) return NextResponse.json({ ok: true });

  if (event.event === "payment.captured") await finaliseOrder(order.id, { paymentId: payment.id });
  if (event.event === "payment.failed" && order.paymentStatus === "PENDING") {
    await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "FAILED" } });
  }
  return NextResponse.json({ ok: true });
}
