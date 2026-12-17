"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SIZES } from "@/lib/constants";

export default function ShopFilters({ categories, showCategory = true }: { categories: { name: string; slug: string }[]; showCategory?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params.toString());
    if (v) p.set(k, v);
    else p.delete(k);
    p.delete("page");
    router.push(`${pathname}?${p.toString()}`, { scroll: false });
  };
  const price = `${params.get("min") ?? ""}-${params.get("max") ?? ""}`;

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {showCategory && (
        <select aria-label="Category" value={params.get("category") ?? ""} onChange={(e) => set("category", e.target.value)} className="input !w-auto !rounded-full !py-2 text-sm">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      )}
      <select aria-label="Size" value={params.get("size") ?? ""} onChange={(e) => set("size", e.target.value)} className="input !w-auto !rounded-full !py-2 text-sm">
        <option value="">Any size</option>
        {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
      <select
        aria-label="Price"
        value={price === "-" ? "" : price}
        onChange={(e) => {
          const [min, max] = e.target.value.split("-");
          const p = new URLSearchParams(params.toString());
          min ? p.set("min", min) : p.delete("min");
          max ? p.set("max", max) : p.delete("max");
          p.delete("page");
          router.push(`${pathname}?${p.toString()}`, { scroll: false });
        }}
        className="input !w-auto !rounded-full !py-2 text-sm"
      >
        <option value="">Any price</option>
        <option value="-999">Under ₹999</option>
        <option value="1000-1999">₹1,000 – ₹1,999</option>
        <option value="2000-2999">₹2,000 – ₹2,999</option>
        <option value="3000-">₹3,000 & above</option>
      </select>
      <select aria-label="Sort" value={params.get("sort") ?? "new"} onChange={(e) => set("sort", e.target.value)} className="input ml-auto !w-auto !rounded-full !py-2 text-sm">
        <option value="new">Newest</option>
        <option value="featured">Bestsellers</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
      </select>
    </div>
  );
}
