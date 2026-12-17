"use client";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export default function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF((v) => ({ ...v, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const r = await fetch("/api/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    const d = await r.json();
    if (!r.ok) {
      setErr(d.error);
      setBusy(false);
      return;
    }
    await signIn("credentials", { email: f.email, password: f.password, redirect: false });
    router.replace(next && next.startsWith("/") && !next.startsWith("//") ? next : "/account");
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div><label className="label" htmlFor="name">Name</label><input id="name" required autoComplete="name" value={f.name} onChange={set("name")} className="input" /></div>
      <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" required autoComplete="email" value={f.email} onChange={set("email")} className="input" /></div>
      <div><label className="label" htmlFor="phone">Mobile (optional)</label><input id="phone" inputMode="numeric" maxLength={10} autoComplete="tel-national" value={f.phone} onChange={set("phone")} className="input" /></div>
      <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" required minLength={8} autoComplete="new-password" value={f.password} onChange={set("password")} className="input" placeholder="At least 8 characters" /></div>
      {err && <p className="text-sm text-ruby-600" role="alert">{err}</p>}
      <button disabled={busy} className="btn-primary w-full">{busy ? "Creating…" : "Create account"}</button>
      <p className="text-center text-sm text-ink-soft">Already have an account? <Link href="/login" className="font-medium text-ruby-600 underline">Log in</Link></p>
    </form>
  );
}
