import Image from "next/image";
import Link from "next/link";
import { BRAND, SHIPPING } from "@/lib/constants";
import { InstagramIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/ui/Icons";
import Newsletter from "./Newsletter";

export default function Footer({ categories }: { categories: { name: string; slug: string }[] }) {
  return (
    <footer className="mt-24 bg-ink text-blush-100">
      <div className="texture h-2 opacity-80" aria-hidden />
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1.3fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid size-14 place-items-center rounded-full bg-blush-50"><Image src="/brand/logo.png" alt="" width={40} height={37} /></span>
            <span className="h-display text-3xl text-blush-50">Bestie</span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-blush-200/80">{BRAND.tagline}. Handpicked women&apos;s wear from Coimbatore, shipped all over India.</p>
          <div className="mt-6 flex gap-2">
            <a href={BRAND.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid size-10 place-items-center rounded-full border border-blush-100/20 hover:border-gold-400 hover:text-gold-400"><InstagramIcon /></a>
            <a href={`https://wa.me/${BRAND.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid size-10 place-items-center rounded-full border border-blush-100/20 hover:border-gold-400 hover:text-gold-400"><WhatsAppIcon /></a>
          </div>
        </div>
        <div>
          <h3 className="eyebrow !text-gold-400">Shop</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-blush-200/80">
            <li><Link href="/shop?sort=new" className="hover:text-white">New In</Link></li>
            {categories.slice(0, 6).map((c) => <li key={c.slug}><Link href={`/category/${c.slug}`} className="hover:text-white">{c.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <h3 className="eyebrow !text-gold-400">Help</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-blush-200/80">
            <li><Link href="/account" className="hover:text-white">Track my order</Link></li>
            <li><Link href="/shipping-policy" className="hover:text-white">Shipping policy</Link></li>
            <li><Link href="/returns" className="hover:text-white">Returns & exchange</Link></li>
            <li><Link href="/refund-policy" className="hover:text-white">Cancellation & refund</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy policy</Link></li>
            <li><Link href="/terms" className="hover:text-white">Terms</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact us</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="eyebrow !text-gold-400">Visit / Reach us</h3>
          <ul className="mt-4 space-y-3 text-sm text-blush-200/80">
            <li><a href={BRAND.mapsUrl} target="_blank" rel="noopener noreferrer" className="flex gap-2 hover:text-white"><PinIcon className="size-4 shrink-0 translate-y-0.5" />{BRAND.address} — get directions</a></li>
            <li><a href={`tel:${BRAND.phoneE164}`} className="flex gap-2 hover:text-white"><PhoneIcon className="size-4 shrink-0 translate-y-0.5" />{BRAND.phone}</a></li>
            <li><a href={`mailto:${BRAND.email}`} className="flex gap-2 hover:text-white"><MailIcon className="size-4 shrink-0 translate-y-0.5" />{BRAND.email}</a></li>
          </ul>
          <div className="mt-6"><Newsletter dark /></div>
        </div>
      </div>
      <div className="border-t border-blush-100/10">
        <div className="container-x flex flex-col gap-2 py-5 text-xs text-blush-200/60 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} {BRAND.legalName}. All rights reserved.</p>
          <p>Free shipping above ₹{SHIPPING.freeAbove.toLocaleString("en-IN")} · Secure prepaid checkout · Website by <a href="https://nugens.in" className="hover:text-gold-400">Nugens</a></p>
        </div>
      </div>
    </footer>
  );
}
