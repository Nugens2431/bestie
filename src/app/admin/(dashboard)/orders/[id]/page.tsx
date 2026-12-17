import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BRAND } from "@/lib/constants";
import { fmtDate, inr, orderNo, waLink } from "@/lib/format";
import OrderUpdateForm from "@/components/admin/OrderUpdateForm";
import PrintButton from "@/components/admin/PrintButton";
import { Badge, PageHead } from "@/components/admin/ui";

export const metadata = { title: "Order" };

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!o) notFound();
  const phone = o.phone.length === 10 ? `91${o.phone}` : o.phone;

  return (
    <>
      <PageHead title={`Order ${orderNo(o.orderNumber)}`}>
        <Link href="/admin/orders" className="btn-outline !py-2.5 print:hidden">Back</Link>
        <a href={waLink(phone, `Hi ${o.customerName}, this is Bestie regarding your order ${orderNo(o.orderNumber)}.`)} target="_blank" rel="noopener noreferrer" className="btn !py-2.5 bg-[#25D366] text-white print:hidden">WhatsApp customer</a>
        <PrintButton />
      </PageHead>
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card p-5">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <Badge v={o.status} /><Badge v={o.paymentStatus} />
              <span className="ml-auto text-ink-soft">{fmtDate(o.createdAt)}</span>
            </div>
            <ul className="mt-4 divide-y divide-blush-100">
              {o.items.map((i) => (
                <li key={i.id} className="flex items-center gap-4 py-3">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-md bg-blush-100">{i.image && <Image src={i.image} alt="" fill sizes="48px" className="object-cover" />}</div>
                  <div className="flex-1 text-sm">
                    {i.productId ? <Link href={`/admin/products/${i.productId}`} className="font-medium hover:text-ruby-600">{i.name}</Link> : <span className="font-medium">{i.name}</span>}
                    <p className="text-xs text-ink-soft">{[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(" · ")}</p>
                  </div>
                  <span className="text-sm text-ink-soft">{inr(i.price)} × {i.quantity}</span>
                  <span className="w-20 text-right text-sm font-medium">{inr(i.price * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="ml-auto mt-4 max-w-xs space-y-1 border-t border-blush-200 pt-4 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{inr(o.subtotal)}</span></div>
              {o.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>−{inr(o.discount)}</span></div>}
              <div className="flex justify-between"><span>Shipping</span><span>{inr(o.shipping)}</span></div>
              <div className="flex justify-between text-base font-semibold"><span>Total</span><span>{inr(o.total)}</span></div>
            </div>
          </section>
          <section className="card grid gap-6 p-5 text-sm sm:grid-cols-2">
            <div>
              <p className="label">Customer</p>
              <p className="font-medium">{o.customerName}</p>
              <p><a href={`tel:${o.phone}`} className="text-terra-600">{o.phone}</a></p>
              <p><a href={`mailto:${o.email}`} className="text-terra-600">{o.email}</a></p>
              <Link href={`/admin/orders?q=${encodeURIComponent(o.email)}&status=ALL`} className="mt-2 inline-block text-xs underline print:hidden">All orders from this customer</Link>
            </div>
            <div>
              <p className="label">Ship to</p>
              <p className="whitespace-pre-line">{[o.customerName, o.line1, o.line2, `${o.city}, ${o.state} ${o.pincode}`, o.phone].filter(Boolean).join("\n")}</p>
            </div>
            {o.notes && <div className="sm:col-span-2"><p className="label">Customer note</p><p>{o.notes}</p></div>}
            {o.razorpayPaymentId && <div className="sm:col-span-2 text-xs text-ink-soft">Razorpay payment: {o.razorpayPaymentId}</div>}
            <p className="hidden text-xs text-ink-soft print:block sm:col-span-2">{BRAND.legalName}, Coimbatore · {BRAND.phone} · {BRAND.email}</p>
          </section>
        </div>
        <section className="card h-fit p-5 print:hidden"><h2 className="mb-4 font-display text-2xl font-semibold">Update</h2><OrderUpdateForm o={o} /></section>
      </div>
    </>
  );
}
