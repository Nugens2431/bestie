import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";
import { waLink } from "@/lib/format";
import ContactForm from "@/components/site/ContactForm";
import { InstagramIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/ui/Icons";

export const metadata: Metadata = { title: "Contact us", description: "Reach Bestie, Coimbatore — call, WhatsApp, email or visit our store." };

export default function ContactPage() {
  const items = [
    { i: WhatsAppIcon, t: "WhatsApp", v: BRAND.phone, href: waLink(BRAND.whatsapp, "Hi Bestie!") },
    { i: PhoneIcon, t: "Call", v: BRAND.phone, href: `tel:${BRAND.phoneE164}` },
    { i: MailIcon, t: "Email", v: BRAND.email, href: `mailto:${BRAND.email}` },
    { i: InstagramIcon, t: "Instagram", v: BRAND.instagramHandle, href: BRAND.instagram },
    { i: PinIcon, t: "Store", v: [BRAND.address, BRAND.hours].filter(Boolean).join(" · "), href: BRAND.mapsUrl },
  ];
  return (
    <div className="container-x py-12">
      <div className="text-center"><p className="eyebrow">We&apos;d love to hear from you</p><h1 className="h-display mt-2 text-5xl">Contact Bestie</h1><p className="mt-3 text-sm text-ink-soft">{BRAND.legalName} · We usually reply on WhatsApp within a few hours.</p></div>
      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <ul className="space-y-3">
          {items.map(({ i: I, t, v, href }) => (
            <li key={t}>
              <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="card flex items-center gap-4 p-5 transition hover:border-terra-400">
                <span className="grid size-12 place-items-center rounded-full bg-blush-100 text-ruby-600"><I /></span>
                <span><span className="block text-xs uppercase tracking-widest text-ink-soft">{t}</span><span className="font-medium">{v}</span></span>
              </a>
            </li>
          ))}
        </ul>
        <ContactForm />
      </div>
    </div>
  );
}
