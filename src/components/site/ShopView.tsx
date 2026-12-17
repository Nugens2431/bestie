import Link from "next/link";
import { Suspense } from "react";
import { getCategories, getShopProducts, type ShopParams } from "@/lib/queries";
import ProductGrid from "./ProductGrid";
import ShopFilters from "./ShopFilters";

export default async function ShopView({ params, title, subtitle, basePath, lockCategory }: { params: ShopParams; title: string; subtitle?: string | null; basePath: string; lockCategory?: boolean }) {
  const [{ products, total, page, pages }, categories] = await Promise.all([getShopProducts(params), getCategories()]);
  const cats = categories.map((c) => ({ name: c.name, slug: c.slug }));
  const pageHref = (n: number) => {
    const p = new URLSearchParams(Object.entries(params).filter(([k, v]) => v && k !== "page" && !(lockCategory && k === "category")) as [string, string][]);
    if (n > 1) p.set("page", String(n));
    const s = p.toString();
    return s ? `${basePath}?${s}` : basePath;
  };

  return (
    <div className="container-x pt-10">
      <div className="texture -mx-4 mb-8 rounded-none px-4 py-10 text-center sm:mx-0 sm:rounded-3xl">
        <h1 className="h-display text-4xl sm:text-5xl">{title}</h1>
        {subtitle && <p className="mx-auto mt-2 max-w-lg text-ink-soft">{subtitle}</p>}
        <p className="mt-2 text-xs uppercase tracking-widest text-ink-soft">{total} styles</p>
      </div>
      {!lockCategory && (
        <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
          <Link href="/shop" className={`shrink-0 rounded-full border px-4 py-1.5 text-sm ${!params.category ? "border-ink bg-ink text-white" : "border-blush-300 bg-white"}`}>All</Link>
          {cats.map((c) => (
            <Link key={c.slug} href={`/category/${c.slug}`} className="shrink-0 rounded-full border border-blush-300 bg-white px-4 py-1.5 text-sm hover:border-ink">{c.name}</Link>
          ))}
        </div>
      )}
      <Suspense>
        <ShopFilters categories={cats} showCategory={false} />
      </Suspense>
      <div className="mt-8">
        {products.length ? (
          <ProductGrid products={products} priorityCount={4} />
        ) : (
          <div className="py-24 text-center">
            <p className="h-display text-3xl">Nothing here yet</p>
            <p className="mt-2 text-ink-soft">Try removing a filter, or check back soon for new drops.</p>
            <Link href="/shop" className="btn-primary mt-6">View all styles</Link>
          </div>
        )}
      </div>
      {pages > 1 && (
        <nav className="mt-12 flex justify-center gap-2" aria-label="Pagination">
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={pageHref(n)} aria-current={n === page ? "page" : undefined} className={`grid size-10 place-items-center rounded-full text-sm ${n === page ? "bg-ruby-600 text-white" : "border border-blush-300 bg-white hover:border-ink"}`}>{n}</Link>
          ))}
        </nav>
      )}
    </div>
  );
}
