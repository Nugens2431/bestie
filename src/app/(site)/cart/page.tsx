"use client";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { inr } from "@/lib/format";
import { nextOfferHint, offerPercent } from "@/lib/pricing";
import { OFFER_NAME } from "@/lib/constants";
import QtyStepper from "@/components/site/QtyStepper";

export default function CartPage() {
  const { lines, ready, setQty, remove, subtotal, count } = useCart();
  if (!ready) return <div className="container-x py-24" />;
  const pct = offerPercent(count);
  const discount = Math.round((subtotal * pct) / 100);
  const hint = nextOfferHint(count);

  if (!lines.length)
    return (
      <div className="container-x py-24 text-center">
        <h1 className="h-display text-4xl">Your bag is empty</h1>
        <p className="mt-2 text-ink-soft">Let&apos;s find something you&apos;ll love.</p>
        <Link href="/shop" className="btn-primary mt-6">Shop now</Link>
      </div>
    );

  return (
    <div className="container-x py-10">
      <h1 className="h-display text-4xl">Your Bag</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <ul className="divide-y divide-blush-200 border-y border-blush-200">
          {lines.map((l) => (
            <li key={l.key} className="flex gap-4 py-5">
              <Link href={`/product/${l.slug}`} className="relative h-36 w-27 shrink-0 overflow-hidden rounded-xl bg-blush-100">
                {l.image && <Image src={l.image} alt={l.name} fill sizes="108px" className="object-cover" />}
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-4">
                  <Link href={`/product/${l.slug}`} className="font-medium hover:text-ruby-600">{l.name}</Link>
                  <span className="font-medium">{inr(l.price * l.quantity)}</span>
                </div>
                <p className="mt-1 text-sm text-ink-soft">{[l.size && `Size ${l.size}`, l.color].filter(Boolean).join(" · ")} · {inr(l.price)} each</p>
                <div className="mt-auto flex items-center gap-4 pt-3">
                  <QtyStepper value={l.quantity} max={l.maxStock} onChange={(q) => setQty(l.key, q)} size="sm" />
                  <button onClick={() => remove(l.key)} className="text-sm text-ink-soft hover:text-ruby-600">Remove</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <aside className="card h-fit space-y-3 p-6 lg:sticky lg:top-28">
          {hint && <p className="rounded-xl bg-gold-300/30 px-4 py-3 text-sm">Add <b>{hint.more}</b> more to get <b>{hint.percent}% off</b> with the {OFFER_NAME}.</p>}
          <div className="flex justify-between text-sm"><span>Subtotal ({count} items)</span><span>{inr(subtotal)}</span></div>
          {discount > 0 && <div className="flex justify-between text-sm text-terra-600"><span>{OFFER_NAME} ({pct}%)</span><span>−{inr(discount)}</span></div>}
          <div className="flex justify-between text-sm text-ink-soft"><span>Shipping</span><span>At checkout</span></div>
          <div className="flex justify-between border-t border-blush-200 pt-3 text-lg font-semibold"><span>Total</span><span>{inr(subtotal - discount)}</span></div>
          <Link href="/checkout" className="btn-primary w-full">Proceed to checkout</Link>
          <Link href="/shop" className="block text-center text-sm text-ink-soft underline">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
