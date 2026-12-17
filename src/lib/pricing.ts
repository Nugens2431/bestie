// Pure, client-safe pricing logic. Server re-computes with DB prices. Prepaid only.
import { HOME_STATE, OFFER_TIERS, SHIPPING } from "./constants";

export function offerPercent(totalQty: number) {
  return OFFER_TIERS.find((t) => totalQty >= t.minQty)?.percent ?? 0;
}

export function nextOfferHint(totalQty: number) {
  const next = [...OFFER_TIERS].reverse().find((t) => t.minQty > totalQty && t.percent > 0);
  if (!next) return null;
  return { more: next.minQty - totalQty, percent: next.percent };
}

export function shippingFee(subtotalAfterDiscount: number, state: string | undefined) {
  if (subtotalAfterDiscount >= SHIPPING.freeAbove) return 0;
  return state === HOME_STATE ? SHIPPING.homeState : SHIPPING.otherStates;
}

export function computeTotals(lines: { price: number; quantity: number }[], state: string | undefined) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const qty = lines.reduce((s, l) => s + l.quantity, 0);
  const percent = offerPercent(qty);
  const discount = Math.round((subtotal * percent) / 100);
  const shipping = lines.length ? shippingFee(subtotal - discount, state) : 0;
  return { subtotal, qty, percent, discount, shipping, total: subtotal - discount + shipping };
}
