"use client";
import { useActionState, useEffect, useRef } from "react";
import { saveCategory, type ActionState } from "@/app/admin/actions";
import ImageUploader from "./ImageUploader";

type C = { id: string; name: string; slug: string; description: string | null; image: string | null; sortOrder: number; active: boolean };

export default function CategoryForm({ c, onDone }: { c?: C; onDone?: () => void }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveCategory, undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok) {
      if (!c) form.current?.reset();
      onDone?.();
    }
  }, [state, c, onDone]);
  return (
    <form ref={form} action={action} className="space-y-3">
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_100px]">
        <input name="name" required defaultValue={c?.name} placeholder="Name" className="input !py-2.5" />
        <input name="slug" defaultValue={c?.slug} placeholder="slug (auto)" className="input !py-2.5" />
        <input name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} className="input !py-2.5" aria-label="Sort order" />
      </div>
      <input name="description" defaultValue={c?.description ?? ""} placeholder="Short description (SEO)" className="input !py-2.5" />
      <div><p className="label">Cover image (optional)</p><ImageUploader key={c?.id ?? "new"} name="image" initial={c?.image ? [c.image] : []} multiple={false} /></div>
      {c && (
        <label className="flex items-center gap-2 text-sm">
          <input type="hidden" name="active" value="off" />
          <input type="checkbox" name="active" value="on" defaultChecked={c.active} className="accent-ruby-600" /> Visible on store
        </label>
      )}
      {state?.error && <p className="text-sm text-ruby-600">{state.error}</p>}
      <button disabled={pending} className="btn-primary !py-2.5">{pending ? "Saving…" : c ? "Save" : "Add category"}</button>
    </form>
  );
}
