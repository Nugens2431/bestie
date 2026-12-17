"use client";
import { useActionState } from "react";
import { saveProduct, type ActionState } from "@/app/admin/actions";
import { SIZES } from "@/lib/constants";
import ImageUploader from "./ImageUploader";

type P = {
  id: string; name: string; slug: string; description: string | null; specifications: string | null; price: number; compareAtPrice: number | null;
  stock: number; images: string[]; sizes: string[]; colors: string[]; fabric: string | null; categoryId: string | null; featured: boolean; isNew: boolean; active: boolean;
};

export default function ProductForm({ product, categories }: { product?: P; categories: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveProduct, undefined);
  const p = product;
  return (
    <form action={action} className="grid gap-6 xl:grid-cols-[1fr_340px]">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="space-y-6">
        <section className="card space-y-4 p-5">
          <div><label className="label" htmlFor="name">Product name</label><input id="name" name="name" required defaultValue={p?.name} className="input" placeholder="e.g. Maroon Chikankari Straight Kurti" /></div>
          <div><label className="label" htmlFor="slug">URL slug (optional)</label><input id="slug" name="slug" defaultValue={p?.slug} className="input" placeholder="auto from name" /></div>
          <div><label className="label" htmlFor="description">Description</label><textarea id="description" name="description" rows={5} defaultValue={p?.description ?? ""} className="input" /></div>
          <div><label className="label" htmlFor="specifications">Specifications (one per line)</label><textarea id="specifications" name="specifications" rows={4} defaultValue={p?.specifications ?? ""} className="input" placeholder={"Fit: Regular\nLength: 46 inches\nWash: Hand wash"} /></div>
        </section>
        <section className="card p-5">
          <p className="label">Images (first = cover, 3:4 portrait works best)</p>
          <ImageUploader name="images" initial={p?.images} />
        </section>
        <section className="card space-y-4 p-5">
          <div>
            <p className="label">Sizes</p>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <label key={s} className="cursor-pointer">
                  <input type="checkbox" name="sizes" value={s} defaultChecked={p ? p.sizes.includes(s) : ["S", "M", "L", "XL", "XXL"].includes(s)} className="peer sr-only" />
                  <span className="block rounded-lg border border-blush-300 px-3 py-1.5 text-sm peer-checked:border-ruby-600 peer-checked:bg-ruby-600 peer-checked:text-white">{s}</span>
                </label>
              ))}
            </div>
          </div>
          <div><label className="label" htmlFor="colors">Colours (comma separated)</label><input id="colors" name="colors" defaultValue={p?.colors.join(", ")} className="input" placeholder="Maroon, Navy" /></div>
          <div><label className="label" htmlFor="fabric">Fabric</label><input id="fabric" name="fabric" defaultValue={p?.fabric ?? ""} className="input" placeholder="Rayon, Cotton, Georgette…" /></div>
        </section>
      </div>
      <div className="space-y-6">
        <section className="card space-y-4 p-5">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="price">Price ₹</label><input id="price" name="price" type="number" min={1} required defaultValue={p?.price} className="input" /></div>
            <div><label className="label" htmlFor="compareAtPrice">MRP ₹</label><input id="compareAtPrice" name="compareAtPrice" type="number" min={0} defaultValue={p?.compareAtPrice ?? ""} className="input" placeholder="optional" /></div>
          </div>
          <div><label className="label" htmlFor="stock">Stock</label><input id="stock" name="stock" type="number" min={0} required defaultValue={p?.stock ?? 10} className="input" /></div>
          <div><label className="label" htmlFor="categoryId">Category</label>
            <select id="categoryId" name="categoryId" defaultValue={p?.categoryId ?? ""} className="input">
              <option value="">— None —</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </section>
        <section className="card space-y-3 p-5 text-sm">
          {([["active", "Live on store", p?.active ?? true], ["featured", "Bestseller / featured", p?.featured ?? false], ["isNew", "Show NEW badge", p?.isNew ?? true]] as const).map(([n, l, d]) => (
            <label key={n} className="flex items-center justify-between"><span>{l}</span><input type="checkbox" name={n} defaultChecked={d} className="size-5 accent-ruby-600" /></label>
          ))}
        </section>
        {state?.error && <p className="rounded-xl bg-ruby-600/10 px-4 py-3 text-sm text-ruby-700" role="alert">{state.error}</p>}
        <button disabled={pending} className="btn-primary w-full">{pending ? "Saving…" : p ? "Save changes" : "Create product"}</button>
      </div>
    </form>
  );
}
