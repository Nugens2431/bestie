"use client";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/context/CartContext";
import { HOME_STATE, INDIAN_STATES, OFFER_NAME, SHIPPING } from "@/lib/constants";
import { inr } from "@/lib/format";
import { computeTotals } from "@/lib/pricing";

type Address = { id: string; label: string | null; fullName: string; phone: string; line1: string; line2: string | null; city: string; state: string; pincode: string; isDefault: boolean };

type RazorpayOptions = {
  key: string; amount: number; currency: string; order_id: string; name: string; description: string; image?: string;
  prefill: Record<string, string>; theme: { color: string };
  handler: (r: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => void;
  modal: { ondismiss: () => void };
};
declare global {
  interface Window { Razorpay?: new (o: RazorpayOptions) => { open: () => void; on: (e: string, cb: () => void) => void } }
}

const empty = { name: "", email: "", phone: "", line1: "", line2: "", city: "", state: HOME_STATE as string, pincode: "", notes: "" };

export default function CheckoutForm() {
  const { lines, ready, clear } = useCart();
  const { data: session } = useSession();
  const router = useRouter();
  const [f, setF] = useState(empty);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [saveAddress, setSaveAddress] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!session?.user) return;
    setF((v) => ({ ...v, name: v.name || session.user.name || "", email: v.email || session.user.email || "" }));
    fetch("/api/account/addresses").then((r) => r.json()).then((d: { addresses: Address[] }) => {
      setAddresses(d.addresses ?? []);
      const def = d.addresses?.find((a) => a.isDefault) ?? d.addresses?.[0];
      if (def) pick(def);
    }).catch(() => {});
  }, [session?.user]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (a: Address) => setF((v) => ({ ...v, name: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2 ?? "", city: a.city, state: a.state, pincode: a.pincode }));
  const totals = useMemo(() => computeTotals(lines, f.state), [lines, f.state]);
  const set = (k: keyof typeof empty) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((v) => ({ ...v, [k]: e.target.value }));

  if (!ready) return <div className="py-24" />;
  if (!lines.length)
    return (
      <div className="py-20 text-center">
        <p className="text-ink-soft">Your bag is empty.</p>
        <Link href="/shop" className="btn-primary mt-6">Shop now</Link>
      </div>
    );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: lines.map((l) => ({ productId: l.productId, quantity: l.quantity, size: l.size, color: l.color })), customer: f, saveAddress: !!session?.user && saveAddress && addresses.length === 0 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      if (!window.Razorpay) throw new Error("Payment window failed to load. Please check your connection and try again.");
      const rz = new window.Razorpay({
        key: data.razorpay.key,
        amount: data.razorpay.amount,
        currency: "INR",
        order_id: data.razorpay.orderId,
        name: "Bestie",
        description: "Bestie order",
        image: `${window.location.origin}/brand/logo.png`,
        prefill: data.prefill,
        theme: { color: "#a50f16" },
        handler: async (r) => {
          setBusy(true);
          const v = await fetch("/api/checkout/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(r) });
          const vd = await v.json();
          if (v.ok) {
            clear();
            router.push(`/order/${vd.orderId}`);
          } else {
            setErr(vd.error || "Payment could not be verified. If money was deducted, contact us — we'll sort it out.");
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on("payment.failed", () => setErr("Payment failed — no money was taken. Please try again or use another UPI app / card."));
      rz.open();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <form onSubmit={submit} className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]">
        <div className="space-y-8">
          {!session?.user && (
            <p className="rounded-xl bg-blush-100 px-4 py-3 text-sm">
              Have an account? <Link href="/login?next=/checkout" className="font-medium text-ruby-600 underline">Log in</Link> for faster checkout — or continue as guest.
            </p>
          )}
          <section>
            <h2 className="h-display mb-4 text-2xl">Contact</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="name">Full name</label><input id="name" required autoComplete="name" value={f.name} onChange={set("name")} className="input" /></div>
              <div><label className="label" htmlFor="phone">Mobile (WhatsApp)</label><input id="phone" required inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} autoComplete="tel-national" value={f.phone} onChange={set("phone")} className="input" placeholder="10-digit number" /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="email">Email</label><input id="email" type="email" required autoComplete="email" value={f.email} onChange={set("email")} className="input" /></div>
            </div>
          </section>

          <section>
            <h2 className="h-display mb-4 text-2xl">Delivery address</h2>
            {addresses.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {addresses.map((a) => (
                  <button key={a.id} type="button" onClick={() => pick(a)} className="rounded-xl border border-blush-300 bg-white px-3 py-2 text-left text-xs hover:border-terra-500">
                    <b>{a.label || a.fullName}</b><br />{a.line1}, {a.city}
                  </button>
                ))}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="label" htmlFor="line1">House / street</label><input id="line1" required autoComplete="address-line1" value={f.line1} onChange={set("line1")} className="input" /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="line2">Area / landmark (optional)</label><input id="line2" autoComplete="address-line2" value={f.line2} onChange={set("line2")} className="input" /></div>
              <div><label className="label" htmlFor="city">City</label><input id="city" required autoComplete="address-level2" value={f.city} onChange={set("city")} className="input" /></div>
              <div><label className="label" htmlFor="pincode">Pincode</label><input id="pincode" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="postal-code" value={f.pincode} onChange={set("pincode")} className="input" /></div>
              <div className="sm:col-span-2"><label className="label" htmlFor="state">State</label>
                <select id="state" required value={f.state} onChange={set("state")} className="input">{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select>
              </div>
              <div className="sm:col-span-2"><label className="label" htmlFor="notes">Order notes (optional)</label><textarea id="notes" rows={2} value={f.notes} onChange={set("notes")} className="input" placeholder="Alteration request, gift note…" /></div>
            </div>
            {session?.user && addresses.length === 0 && (
              <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="accent-ruby-600" /> Save this address for next time</label>
            )}
          </section>

          <section>
            <h2 className="h-display mb-4 text-2xl">Payment</h2>
            <div className="rounded-2xl border border-ruby-600 bg-ruby-600/5 p-4">
              <p className="font-medium">Pay securely online</p>
              <p className="mt-0.5 text-xs text-ink-soft">UPI (GPay, PhonePe, Paytm), cards, net banking & wallets via Razorpay.</p>
              <p className="mt-2 text-xs text-ink-soft">{f.state === HOME_STATE ? "Free shipping in Tamil Nadu" : `₹${SHIPPING.otherStates} shipping · free above ₹${SHIPPING.freeAbove.toLocaleString("en-IN")}`}</p>
            </div>
            <p className="mt-3 text-xs text-ink-soft">Cash on Delivery is not available. All orders are prepaid.</p>
          </section>
        </div>

        <aside className="card h-fit p-6 lg:sticky lg:top-28">
          <h2 className="h-display text-2xl">Order summary</h2>
          <ul className="mt-4 max-h-72 space-y-4 overflow-y-auto">
            {lines.map((l) => (
              <li key={l.key} className="flex gap-3">
                <div className="relative h-20 w-15 shrink-0 overflow-hidden rounded-lg bg-blush-100">
                  {l.image && <Image src={l.image} alt="" fill sizes="60px" className="object-cover" />}
                  <span className="absolute -right-0 -top-0 grid size-5 place-items-center rounded-bl-lg bg-ink text-[10px] text-white">{l.quantity}</span>
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="line-clamp-2">{l.name}</p>
                  <p className="text-xs text-ink-soft">{[l.size, l.color].filter(Boolean).join(" · ")}</p>
                </div>
                <span className="text-sm">{inr(l.price * l.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 space-y-2 border-t border-blush-200 pt-4 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{inr(totals.subtotal)}</span></div>
            {totals.discount > 0 && <div className="flex justify-between text-terra-600"><span>{OFFER_NAME} ({totals.percent}%)</span><span>−{inr(totals.discount)}</span></div>}
            <div className="flex justify-between"><span>Shipping</span><span>{totals.shipping ? inr(totals.shipping) : "Free"}</span></div>
            <div className="flex justify-between border-t border-blush-200 pt-3 text-lg font-semibold"><span>Total</span><span>{inr(totals.total)}</span></div>
          </div>
          {err && <p className="mt-4 rounded-xl bg-ruby-600/10 px-4 py-3 text-sm text-ruby-700" role="alert">{err}</p>}
          <button disabled={busy} className="btn-primary mt-5 w-full">{busy ? "Please wait…" : `Pay ${inr(totals.total)}`}</button>
          <p className="mt-3 text-center text-[11px] text-ink-soft">By paying you agree to our <Link href="/terms" className="underline">Terms</Link>, <Link href="/shipping-policy" className="underline">Shipping</Link> and <Link href="/refund-policy" className="underline">Cancellation & Refund</Link> policies.</p>
        </aside>
      </form>
    </>
  );
}
