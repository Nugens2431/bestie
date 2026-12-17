"use client";
import { useEffect, useState } from "react";
import { getViewed } from "@/lib/behavior";
import ProductCard, { type CardProduct } from "./ProductCard";

export default function RecentlyViewed({ excludeId, title = "Recently viewed" }: { excludeId?: string; title?: string }) {
  const [items, setItems] = useState<CardProduct[]>([]);
  useEffect(() => {
    const ids = getViewed().filter((x) => x !== excludeId).slice(0, 8);
    if (!ids.length) return;
    fetch("/api/products/by-ids", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) })
      .then((r) => r.json())
      .then((d) => setItems(d.products ?? []))
      .catch(() => {});
  }, [excludeId]);
  if (!items.length) return null;
  return (
    <section className="container-x mt-20">
      <h2 className="h-display text-3xl">{title}</h2>
      <div className="-mx-4 mt-6 flex snap-x gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
        {items.map((p) => (
          <div key={p.id} className="w-[44%] shrink-0 snap-start sm:w-[30%] lg:w-[22%]"><ProductCard p={p} /></div>
        ))}
      </div>
    </section>
  );
}
