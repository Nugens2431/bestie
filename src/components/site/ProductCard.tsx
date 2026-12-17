"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { inr } from "@/lib/format";
import WishlistButton from "./WishlistButton";

export type CardProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  stock: number;
  isNew: boolean;
  sizes: string[];
  category: { name: string; slug: string } | null;
};

export default function ProductCard({ p, priority = false }: { p: CardProduct; priority?: boolean }) {
  const { add } = useCart();
  const router = useRouter();
  const off = p.compareAtPrice && p.compareAtPrice > p.price ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100) : 0;
  const soldOut = p.stock <= 0;
  const needsSize = p.sizes.length > 1;

  const buyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    if (needsSize) return router.push(`/product/${p.slug}?buy=1`);
    add({ productId: p.id, slug: p.slug, name: p.name, image: p.images[0] ?? null, price: p.price, size: p.sizes[0], maxStock: p.stock });
    router.push("/checkout");
  };

  return (
    <Link href={`/product/${p.slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-blush-100">
        {p.images[0] ? (
          <Image src={p.images[0]} alt={p.name} fill priority={priority} sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 25vw" className="object-cover transition duration-700 group-hover:scale-[1.04]" />
        ) : null}
        {p.images[1] && (
          <Image src={p.images[1]} alt="" fill sizes="(max-width:640px) 50vw, 25vw" className="object-cover opacity-0 transition duration-700 group-hover:opacity-100" />
        )}
        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {off > 0 && <span className="rounded-full bg-ruby-600 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white">{off}% OFF</span>}
          {p.isNew && !off && <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-terra-600">NEW</span>}
        </div>
        <WishlistButton id={p.id} className="absolute right-2.5 top-2.5 size-9 bg-white/85 backdrop-blur" />
        {soldOut ? (
          <div className="absolute inset-x-2.5 bottom-2.5 rounded-full bg-ink/75 py-2 text-center text-xs text-white">Sold out</div>
        ) : (
          <button onClick={buyNow} className="absolute inset-x-2.5 bottom-2.5 translate-y-2 rounded-full bg-white/95 py-2.5 text-xs font-medium tracking-wide text-ink opacity-100 shadow-sm transition hover:bg-ruby-600 hover:text-white lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100">
            Buy Now
          </button>
        )}
      </div>
      <div className="px-1 pt-3">
        {p.category && <p className="text-[10px] uppercase tracking-[.2em] text-ink-soft">{p.category.name}</p>}
        <h3 className="mt-0.5 line-clamp-1 text-[15px] font-medium text-ink group-hover:text-ruby-600">{p.name}</h3>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-semibold">{inr(p.price)}</span>
          {off > 0 && <span className="text-xs text-ink-soft line-through">{inr(p.compareAtPrice!)}</span>}
        </div>
      </div>
    </Link>
  );
}
