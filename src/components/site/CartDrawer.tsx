"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { inr } from "@/lib/format";
import { nextOfferHint, offerPercent } from "@/lib/pricing";
import { OFFER_NAME } from "@/lib/constants";
import { BagIcon, CloseIcon } from "@/components/ui/Icons";
import QtyStepper from "./QtyStepper";

export default function CartDrawer() {
  const { open, setOpen, lines, subtotal, count, setQty, remove } = useCart();
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [open, setOpen]);
  if (!open) return null;
  const pct = offerPercent(count);
  const hint = nextOfferHint(count);
  const discount = Math.round((subtotal * pct) / 100);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping bag">
      <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-blush-50 shadow-2xl animate-fade-up">
        <div className="flex items-center justify-between border-b border-blush-200 px-5 py-4">
          <h2 className="h-display text-2xl">Your Bag <span className="text-base text-ink-soft">({count})</span></h2>
          <button onClick={() => setOpen(false)} className="p-2" aria-label="Close bag"><CloseIcon /></button>
        </div>

        {hint && lines.length > 0 && (
          <div className="bg-gold-300/30 px-5 py-2.5 text-center text-[13px] text-ink">
            Add <b>{hint.more}</b> more {hint.more === 1 ? "piece" : "pieces"} to unlock <b>{hint.percent}% off</b> — {OFFER_NAME}
          </div>
        )}

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <BagIcon className="size-12 text-blush-300" />
            <p className="text-ink-soft">Your bag is empty.</p>
            <Link href="/shop" onClick={() => setOpen(false)} className="btn-primary">Start shopping</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-blush-200 overflow-y-auto px-5">
              {lines.map((l) => (
                <li key={l.key} className="flex gap-4 py-4">
                  <Link href={`/product/${l.slug}`} onClick={() => setOpen(false)} className="relative h-28 w-21 shrink-0 overflow-hidden rounded-lg bg-blush-100">
                    {l.image && <Image src={l.image} alt={l.name} fill sizes="84px" className="object-cover" />}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link href={`/product/${l.slug}`} onClick={() => setOpen(false)} className="line-clamp-2 text-sm font-medium">{l.name}</Link>
                    <p className="mt-0.5 text-xs text-ink-soft">{[l.size, l.color].filter(Boolean).join(" · ")}</p>
                    <div className="mt-auto flex items-center justify-between">
                      <QtyStepper value={l.quantity} max={l.maxStock} onChange={(q) => setQty(l.key, q)} size="sm" />
                      <span className="text-sm font-medium">{inr(l.price * l.quantity)}</span>
                    </div>
                    <button onClick={() => remove(l.key)} className="mt-1 self-start text-xs text-ink-soft underline-offset-2 hover:text-ruby-600 hover:underline">Remove</button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-blush-200 bg-white px-5 py-5">
              <div className="flex justify-between text-sm"><span>Subtotal</span><span>{inr(subtotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-sm text-terra-600"><span>{OFFER_NAME} ({pct}%)</span><span>−{inr(discount)}</span></div>}
              <p className="text-xs text-ink-soft">Shipping calculated at checkout.</p>
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full">Checkout · {inr(subtotal - discount)}</Link>
              <Link href="/cart" onClick={() => setOpen(false)} className="block text-center text-xs text-ink-soft underline">View full bag</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
