"use client";
import { useState } from "react";

export default function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", phone: "", message: "", website: "" });
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((v) => ({ ...v, [k]: e.target.value }));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy");
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) }).catch(() => null);
    setState(r?.ok ? "done" : "error");
  };
  if (state === "done") return <div className="card p-8 text-center"><p className="h-display text-3xl">Thank you!</p><p className="mt-2 text-ink-soft">We&apos;ll get back to you shortly.</p></div>;
  return (
    <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8">
      <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} className="hidden" aria-hidden />
      <div><label className="label" htmlFor="c-name">Name</label><input id="c-name" required value={f.name} onChange={set("name")} className="input" /></div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="c-email">Email</label><input id="c-email" type="email" value={f.email} onChange={set("email")} className="input" /></div>
        <div><label className="label" htmlFor="c-phone">Phone</label><input id="c-phone" inputMode="tel" value={f.phone} onChange={set("phone")} className="input" /></div>
      </div>
      <div><label className="label" htmlFor="c-msg">Message</label><textarea id="c-msg" required rows={5} value={f.message} onChange={set("message")} className="input" /></div>
      {state === "error" && <p className="text-sm text-ruby-600">Please add your name and a message.</p>}
      <button disabled={state === "busy"} className="btn-primary w-full">{state === "busy" ? "Sending…" : "Send message"}</button>
    </form>
  );
}
