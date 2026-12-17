"use client";
import { useActionState } from "react";
import { saveSettings, type ActionState } from "@/app/admin/actions";

const fields = [
  { k: "announcement", l: "Announcement ticker (separate items with ·)" },
  { k: "heroTitle", l: "Homepage headline (last word shows in italic red)" },
  { k: "heroSubtitle", l: "Homepage sub-text" },
  { k: "instagramNote", l: "Instagram card text" },
] as const;

export default function SettingsForm({ values }: { values: Record<string, string> }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveSettings, undefined);
  return (
    <form action={action} className="card max-w-2xl space-y-4 p-6">
      {fields.map((f) => (
        <div key={f.k}><label className="label" htmlFor={f.k}>{f.l}</label><textarea id={f.k} name={f.k} rows={2} defaultValue={values[f.k]} className="input" /></div>
      ))}
      {state?.ok && <p className="text-sm text-emerald-700">Saved ✓ — live on the store now.</p>}
      <button disabled={pending} className="btn-primary">{pending ? "Saving…" : "Save settings"}</button>
    </form>
  );
}
