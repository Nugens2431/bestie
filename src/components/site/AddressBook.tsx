"use client";
import { useEffect, useState } from "react";
import { INDIAN_STATES, HOME_STATE } from "@/lib/constants";

type A = { id: string; label: string | null; fullName: string; phone: string; line1: string; line2: string | null; city: string; state: string; pincode: string; isDefault: boolean };
const blank = { label: "", fullName: "", phone: "", line1: "", line2: "", city: "", state: HOME_STATE as string, pincode: "" };

export default function AddressBook() {
  const [list, setList] = useState<A[]>([]);
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState(blank);
  const [err, setErr] = useState("");
  const load = () => fetch("/api/account/addresses").then((r) => r.json()).then((d) => setList(d.addresses ?? []));
  useEffect(() => { load(); }, []);
  const set = (k: keyof typeof blank) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((v) => ({ ...v, [k]: e.target.value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const r = await fetch("/api/account/addresses", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    if (!r.ok) return setErr((await r.json()).error);
    setF(blank); setAdding(false); setErr(""); load();
  };

  return (
    <div className="space-y-3">
      {list.map((a) => (
        <div key={a.id} className="card p-4 text-sm">
          <div className="flex items-center justify-between">
            <b>{a.label || a.fullName}</b>
            {a.isDefault ? <span className="rounded-full bg-gold-300/50 px-2 py-0.5 text-[10px] uppercase tracking-wider">Default</span> : (
              <button onClick={() => fetch("/api/account/addresses", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: a.id }) }).then(load)} className="text-xs text-terra-600 underline">Make default</button>
            )}
          </div>
          <p className="mt-1 text-ink-soft">{a.fullName}, {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.pincode} · {a.phone}</p>
          <button onClick={() => fetch(`/api/account/addresses?id=${a.id}`, { method: "DELETE" }).then(load)} className="mt-2 text-xs text-ink-soft hover:text-ruby-600">Delete</button>
        </div>
      ))}
      {adding ? (
        <form onSubmit={save} className="card space-y-3 p-4">
          <input placeholder="Label (Home, Office…)" value={f.label} onChange={set("label")} className="input" />
          <input required placeholder="Full name" value={f.fullName} onChange={set("fullName")} className="input" />
          <input required placeholder="Mobile" inputMode="numeric" maxLength={10} value={f.phone} onChange={set("phone")} className="input" />
          <input required placeholder="House / street" value={f.line1} onChange={set("line1")} className="input" />
          <input placeholder="Area / landmark" value={f.line2} onChange={set("line2")} className="input" />
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="City" value={f.city} onChange={set("city")} className="input" />
            <input required placeholder="Pincode" inputMode="numeric" maxLength={6} value={f.pincode} onChange={set("pincode")} className="input" />
          </div>
          <select value={f.state} onChange={set("state")} className="input">{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</select>
          {err && <p className="text-sm text-ruby-600">{err}</p>}
          <div className="flex gap-2"><button className="btn-primary flex-1 !py-2.5">Save</button><button type="button" onClick={() => setAdding(false)} className="btn-outline !py-2.5">Cancel</button></div>
        </form>
      ) : (
        <button onClick={() => setAdding(true)} className="btn-outline w-full">+ Add address</button>
      )}
    </div>
  );
}
