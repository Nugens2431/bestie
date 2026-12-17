import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BRAND } from "@/lib/constants";
import { inr, orderNo, waLink } from "@/lib/format";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!o) notFound();
  const ok = o.status !== "PENDING" && o.status !== "CANCELLED";

  return (
    <div className="container-x max-w-2xl py-14">
      <div className="text-center">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-ruby-600 text-3xl text-white">{ok ? "✓" : "!"}</div>
        <h1 className="h-display mt-5 text-4xl">{ok ? "Thank you, bestie!" : o.status === "CANCELLED" ? "Order cancelled" : "Awaiting payment"}</h1>
        <p className="mt-2 text-ink-soft">
          {ok ? <>Your order <b className="text-ink">{orderNo(o.orderNumber)}</b> is confirmed. A confirmation has been sent to {o.email}.</> : <>We haven&apos;t received payment for {orderNo(o.orderNumber)} yet. If money was deducted, please message us.</>}
        </p>
      </div>
      <div className="card mt-10 p-6">
        <ul className="divide-y divide-blush-200">
          {o.items.map((i) => (
            <li key={i.id} className="flex gap-4 py-3">
              <div className="relative h-20 w-15 shrink-0 overflow-hidden rounded-lg bg-blush-100">{i.image && <Image src={i.image} alt="" fill sizes="60px" className="object-cover" />}</div>
              <div className="flex-1 text-sm"><p>{i.name}</p><p className="text-xs text-ink-soft">{[i.size, i.color].filter(Boolean).join(" · ")} × {i.quantity}</p></div>
              <span className="text-sm">{inr(i.price * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1.5 border-t border-blush-200 pt-4 text-sm">
          <div className="flex justify-between"><span>Subtotal</span><span>{inr(o.subtotal)}</span></div>
          {o.discount > 0 && <div className="flex justify-between text-terra-600"><span>Bestie Offer</span><span>−{inr(o.discount)}</span></div>}
          <div className="flex justify-between"><span>Shipping</span><span>{o.shipping ? inr(o.shipping) : "Free"}</span></div>
          <div className="flex justify-between pt-2 text-base font-semibold"><span>Total</span><span>{inr(o.total)}</span></div>
          <p className="pt-2 text-ink-soft">{o.paymentStatus === "PAID" ? "Paid online ✓" : "Payment pending"}</p>
        </div>
        <p className="mt-4 border-t border-blush-200 pt-4 text-sm text-ink-soft">Ship to: {o.customerName}, {o.line1}{o.line2 ? `, ${o.line2}` : ""}, {o.city}, {o.state} {o.pincode}</p>
      </div>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link href="/shop" className="btn-primary">Continue shopping</Link>
        <a href={waLink(BRAND.whatsapp, `Hi Bestie, I have a question about my order ${orderNo(o.orderNumber)}`)} target="_blank" rel="noopener noreferrer" className="btn-outline">Questions? WhatsApp us</a>
      </div>
    </div>
  );
}
