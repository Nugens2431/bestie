"use client";
import { useState } from "react";
import CategoryForm from "./CategoryForm";

type C = { id: string; name: string; slug: string; description: string | null; image: string | null; sortOrder: number; active: boolean; _count: { products: number } };

export default function CategoryRow({ c, deleteSlot }: { c: C; deleteSlot: React.ReactNode }) {
  const [edit, setEdit] = useState(false);
  return (
    <li className="card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-medium">{c.name}</span>
        <span className="text-xs text-ink-soft">/{c.slug} · {c._count.products} products · order {c.sortOrder}</span>
        {!c.active && <span className="rounded-full bg-zinc-100 px-2 text-[11px]">Hidden</span>}
        <div className="ml-auto flex gap-3 text-sm">
          <button onClick={() => setEdit((v) => !v)} className="text-terra-600">{edit ? "Close" : "Edit"}</button>
          {deleteSlot}
        </div>
      </div>
      {edit && <div className="mt-4 border-t border-blush-200 pt-4"><CategoryForm c={c} onDone={() => setEdit(false)} /></div>}
    </li>
  );
}
