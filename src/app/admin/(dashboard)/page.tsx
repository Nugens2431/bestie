import Image from "next/image";
import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { inr } from "@/lib/format";
import { quickStock, toggleProduct } from "@/app/admin/actions";
import { PageHead, SearchBar, Table } from "@/components/admin/ui";

export const metadata = { title: "Products" };

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string; category?: string; saved?: string }> }) {
  const { q, category, saved } = await searchParams;
  const where: Prisma.ProductWhereInput = {};
  if (q) where.name = { contains: q, mode: "insensitive" };
  if (category) where.categoryId = category;
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ where, orderBy: { createdAt: "desc" }, include: { category: true }, take: 300 }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <>
      <PageHead title="Products"><Link href="/admin/products/new" className="btn-primary !py-2.5">+ Add product</Link></PageHead>
      {saved && <p className="mb-4 rounded-xl bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">Product saved.</p>}
      <SearchBar placeholder="Search products…" defaultValue={q} extra={
        <select name="category" defaultValue={category ?? ""} className="input !w-auto !py-2.5">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      } />
      <Table head={["", "Product", "Category", "Price", "Stock", "Live", "Featured", ""]}>
        {products.map((p) => (
          <tr key={p.id} className="hover:bg-blush-50">
            <td className="px-4 py-2"><div className="relative h-14 w-11 overflow-hidden rounded-md bg-blush-100">{p.images[0] && <Image src={p.images[0]} alt="" fill sizes="44px" className="object-cover" />}</div></td>
            <td className="px-4 py-2"><Link href={`/admin/products/${p.id}`} className="font-medium hover:text-ruby-600">{p.name}</Link><div className="text-xs text-ink-soft">{p.sizes.join(", ")}</div></td>
            <td className="px-4 py-2 text-ink-soft">{p.category?.name ?? "—"}</td>
            <td className="px-4 py-2">{inr(p.price)}{p.compareAtPrice ? <div className="text-xs text-ink-soft line-through">{inr(p.compareAtPrice)}</div> : null}</td>
            <td className="px-4 py-2">
              <form action={quickStock} className="flex items-center gap-1">
                <input type="hidden" name="id" value={p.id} />
                <input name="stock" type="number" min={0} defaultValue={p.stock} className={`w-16 rounded-lg border px-2 py-1 text-sm ${p.stock <= 3 ? "border-terra-400 text-terra-700" : "border-blush-300"}`} aria-label="Stock" />
                <button className="text-xs text-terra-600">Save</button>
              </form>
            </td>
            <td className="px-4 py-2"><form action={toggleProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="active" /><button className={`h-6 w-11 rounded-full p-0.5 transition ${p.active ? "bg-emerald-500" : "bg-zinc-300"}`} aria-label="Toggle live"><span className={`block size-5 rounded-full bg-white transition ${p.active ? "translate-x-5" : ""}`} /></button></form></td>
            <td className="px-4 py-2"><form action={toggleProduct}><input type="hidden" name="id" value={p.id} /><input type="hidden" name="field" value="featured" /><button className={`text-lg ${p.featured ? "text-gold-500" : "text-zinc-300"}`} aria-label="Toggle featured">★</button></form></td>
            <td className="px-4 py-2 text-right"><Link href={`/admin/products/${p.id}`} className="text-sm text-terra-600">Edit</Link></td>
          </tr>
        ))}
        {!products.length && <tr><td colSpan={8} className="px-4 py-12 text-center text-ink-soft">No products yet — <Link href="/admin/products/new" className="text-ruby-600 underline">add your first one</Link>.</td></tr>}
      </Table>
    </>
  );
}
