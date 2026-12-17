import Link from "next/link";
import { BRAND, POLICY } from "@/lib/constants";

export type Section = { h: string; p: React.ReactNode[] };

const links = [
  ["/shipping-policy", "Shipping"],
  ["/returns", "Returns & Exchange"],
  ["/refund-policy", "Cancellation & Refund"],
  ["/privacy", "Privacy"],
  ["/terms", "Terms"],
] as const;

export default function PolicyPage({ title, intro, sections, path }: { title: string; intro: string; sections: Section[]; path: string }) {
  return (
    <div className="container-x max-w-3xl py-14">
      <nav className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 text-sm [scrollbar-width:none]" aria-label="Policies">
        {links.map(([href, label]) => (
          <Link key={href} href={href} aria-current={href === path ? "page" : undefined} className={`shrink-0 rounded-full border px-4 py-1.5 ${href === path ? "border-ink bg-ink text-white" : "border-blush-300 bg-white hover:border-ink"}`}>{label}</Link>
        ))}
      </nav>
      <h1 className="h-display text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-2 text-xs text-ink-soft">Last updated: {POLICY.lastUpdated}</p>
      <div className="gold-rule my-6" />
      <p className="leading-relaxed text-ink-soft">{intro}</p>
      <div className="mt-8 space-y-8">
        {sections.map((s) => (
          <section key={s.h}>
            <h2 className="font-display text-2xl font-semibold">{s.h}</h2>
            <div className="mt-2 space-y-2 leading-relaxed text-ink-soft">{s.p.map((x, i) => <p key={i}>{x}</p>)}</div>
          </section>
        ))}
      </div>
      <div className="card mt-12 p-6 text-sm">
        <p className="font-medium">Questions about this policy?</p>
        <p className="mt-1 text-ink-soft">
          {BRAND.legalName} · {BRAND.address}<br />
          WhatsApp / call {BRAND.phone}{BRAND.hours ? ` (${BRAND.hours})` : ""} · {BRAND.email}
        </p>
      </div>
    </div>
  );
}
