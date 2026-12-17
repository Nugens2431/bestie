"use client";
import { useState } from "react";

export default function Newsletter({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("loading");
    const r = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
    setState(r?.ok ? "done" : "error");
  };
  if (state === "done") return <p className={`text-sm ${dark ? "text-gold-300" : "text-terra-600"}`}>You&apos;re on the list, bestie! 💖</p>;
  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <label htmlFor={`nl-${dark}`} className={`text-xs ${dark ? "text-blush-200/70" : "text-ink-soft"}`}>Get new arrivals & offers first</label>
      <div className="flex gap-2">
        <input id={`nl-${dark}`} type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" className={`min-w-0 flex-1 rounded-full px-4 py-2.5 text-sm outline-none ${dark ? "bg-white/10 text-white placeholder:text-blush-200/50 focus:bg-white/15" : "input !rounded-full !py-2.5"}`} />
        <button disabled={state === "loading"} className="btn-gold !px-5 !py-2.5">Join</button>
      </div>
      {state === "error" && <p className="text-xs text-ruby-500">Please enter a valid email.</p>}
    </form>
  );
}
