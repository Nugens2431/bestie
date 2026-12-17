"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useWishlist } from "@/context/WishlistContext";
import ProductGrid from "@/components/site/ProductGrid";
import type { CardProduct } from "@/components/site/ProductCard";

export default function WishlistPage() {
  const { ids, ready } = useWishlist();
  const [items, setItems] = useState<CardProduct[] | null>(null);
  useEffect(() => {
    if (!ready) return;
    if (!ids.length) return setItems([]);
    fetch("/api/products/by-ids", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) })
      .then((r) => r.json()).then((d) => setItems(d.products ?? [])).catch(() => setItems([]));
  }, [ids, ready]);

  return (
    <div className="container-x py-10">
      <h1 className="h-display text-4xl">Wishlist</h1>
      {items === null ? (
        <div className="py-24" />
      ) : items.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-ink-soft">Tap the ♡ on any style to save it here.</p>
          <Link href="/shop" className="btn-primary mt-6">Explore styles</Link>
        </div>
      ) : (
        <div className="mt-8"><ProductGrid products={items} /></div>
      )}
    </div>
  );
}
