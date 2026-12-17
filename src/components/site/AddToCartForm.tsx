"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { BRAND } from "@/lib/constants";
import { waLink } from "@/lib/format";
import { WhatsAppIcon } from "@/components/ui/Icons";
import QtyStepper from "./QtyStepper";
import WishlistButton from "./WishlistButton";

type P = { id: string; slug: string; name: string; price: number; images: string[]; sizes: string[]; colors: string[]; stock: number };

export default function AddToCartForm({ p }: { p: P }) {
  const { add, setOpen } = useCart();
  const router = useRouter();
  const params = useSearchParams();
  const [size, setSize] = useState<string | undefined>(p.sizes.length === 1 ? p.sizes[0] : undefined);
  const [color, setColor] = useState<string | undefined>(p.colors[0]);
  const [qty, setQty] = useState(1);
  const [err, setErr] = useState("");
  const soldOut = p.stock <= 0;

  useEffect(() => {
    if (params.get("buy") === "1") document.getElementById("size-picker")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [params]);

  const commit = () => {
    if (p.sizes.length > 0 && !size) {
      setErr("Please select a size");
      return false;
    }
    setErr("");
    add({ productId: p.id, slug: p.slug, name: p.name, image: p.images[0] ?? null, price: p.price, size, color, maxStock: p.stock }, qty);
    return true;
  };

  return (
    <div className="space-y-6">
      {p.colors.length > 0 && (
        <div>
          <p className="label">Colour: <span className="normal-case tracking-normal text-ink">{color}</span></p>
          <div className="flex flex-wrap gap-2">
            {p.colors.map((c) => (
              <button key={c} type="button" onClick={() => setColor(c)} aria-pressed={color === c} className={`rounded-full border px-4 py-2 text-sm transition ${color === c ? "border-ink bg-ink text-white" : "border-blush-300 bg-white hover:border-ink"}`}>{c}</button>
            ))}
          </div>
        </div>
      )}
      {p.sizes.length > 0 && (
        <div id="size-picker">
          <div className="flex items-center justify-between">
            <p className="label">Size</p>
            <a href={waLink(BRAND.whatsapp, `Hi Bestie, can you help me with sizing for ${p.name}?`)} target="_blank" rel="noopener noreferrer" className="text-xs text-terra-600 underline underline-offset-2">Need size help?</a>
          </div>
          <div className="flex flex-wrap gap-2">
            {p.sizes.map((s) => (
              <button key={s} type="button" onClick={() => { setSize(s); setErr(""); }} aria-pressed={size === s} className={`min-w-12 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition ${size === s ? "border-ruby-600 bg-ruby-600 text-white" : "border-blush-300 bg-white hover:border-ruby-600"}`}>{s}</button>
            ))}
          </div>
          {err && <p className="mt-2 text-sm text-ruby-600" role="alert">{err}</p>}
        </div>
      )}

      {!soldOut && (
        <div className="flex items-center gap-4">
          <QtyStepper value={qty} max={Math.min(p.stock, 10)} onChange={setQty} />
          {p.stock <= 5 && <span className="text-xs font-medium text-terra-600">Only {p.stock} left!</span>}
        </div>
      )}

      <div className="flex gap-3">
        {soldOut ? (
          <a href={waLink(BRAND.whatsapp, `Hi Bestie, is ${p.name} coming back in stock?`)} target="_blank" rel="noopener noreferrer" className="btn-outline flex-1">Notify me on WhatsApp</a>
        ) : (
          <>
            <button type="button" onClick={() => commit() && setOpen(true)} className="btn-outline flex-1">Add to Bag</button>
            <button type="button" onClick={() => commit() && router.push("/checkout")} className="btn-primary flex-1">Buy Now</button>
          </>
        )}
        <WishlistButton id={p.id} className="size-12 shrink-0 border border-blush-300 bg-white" />
      </div>

      <a href={waLink(BRAND.whatsapp, `Hi Bestie! I'm interested in ${p.name} (${BRAND.siteUrl}/product/${p.slug})`)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-full bg-[#25D366]/10 py-3 text-sm font-medium text-[#128C7E] hover:bg-[#25D366]/20">
        <WhatsAppIcon /> Order / enquire on WhatsApp
      </a>
    </div>
  );
}
