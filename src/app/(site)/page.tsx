import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { productCardSelect } from "@/lib/queries";
import { getSettings } from "@/lib/settings";
import { BRAND, OFFER_NAME, OFFER_TIERS, POLICY, SHIPPING } from "@/lib/constants";
import ProductGrid from "@/components/site/ProductGrid";
import RecentlyViewed from "@/components/site/RecentlyViewed";
import Newsletter from "@/components/site/Newsletter";
import { CashIcon, ChevronRight, InstagramIcon, PinIcon, ShieldIcon, SparkIcon, TruckIcon } from "@/components/ui/Icons";

export default async function Home() {
  const [settings, newIn, featured, categories] = await Promise.all([
    getSettings(),
    prisma.product.findMany({ where: { active: true }, orderBy: { createdAt: "desc" }, take: 8, select: productCardSelect }).catch(() => []),
    prisma.product.findMany({ where: { active: true, featured: true }, orderBy: { updatedAt: "desc" }, take: 8, select: productCardSelect }).catch(() => []),
    prisma.category
      .findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { products: { where: { active: true }, take: 1, select: { images: true }, orderBy: { createdAt: "desc" } } } })
      .catch(() => []),
  ]);
  const heroImgs = (featured.length ? featured : newIn).map((p) => p.images[0]).filter(Boolean).slice(0, 2);

  return (
    <>
      {/* HERO */}
      <section className="texture relative overflow-hidden">
        <div className="container-x grid items-center gap-10 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div className="animate-fade-up">
            <p className="eyebrow">Bestie · Coimbatore</p>
            <h1 className="h-display mt-4 text-[44px] text-ink sm:text-6xl lg:text-7xl">
              {settings.heroTitle.split(" ").slice(0, -1).join(" ")}{" "}
              <span className="italic text-ruby-600">{settings.heroTitle.split(" ").slice(-1)}</span>
            </h1>
            <div className="gold-rule mt-6" />
            <p className="mt-6 max-w-md text-base leading-relaxed text-ink-soft sm:text-lg">{settings.heroSubtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop?sort=new" className="btn-primary">Shop New Arrivals</Link>
              <Link href="/shop" className="btn-outline">Explore All</Link>
            </div>
            <p className="mt-6 text-xs tracking-wide text-ink-soft">✦ Shipping all over India &nbsp; ✦ Secure UPI & card payments &nbsp; ✦ Easy size exchange</p>
          </div>
          <div className="relative mx-auto grid w-full max-w-lg grid-cols-2 gap-4">
            <div className="relative mt-10 aspect-[3/4] overflow-hidden rounded-t-full border-4 border-white bg-blush-100 shadow-xl shadow-terra-700/10">
              {heroImgs[0] ? <Image src={heroImgs[0]} alt="Bestie collection" fill priority sizes="(max-width:1024px) 50vw, 25vw" className="object-cover" /> : <Image src="/brand/logo.png" alt="Bestie" fill className="object-contain p-8" priority />}
            </div>
            <div className="relative aspect-[3/4] overflow-hidden rounded-t-full border-4 border-white bg-blush-100 shadow-xl shadow-terra-700/10">
              {heroImgs[1] ? <Image src={heroImgs[1]} alt="Bestie collection" fill sizes="(max-width:1024px) 50vw, 25vw" className="object-cover" /> : <div className="absolute inset-0 bg-gradient-to-b from-terra-400 to-ruby-600" />}
            </div>
            <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white px-5 py-2.5 text-center shadow-lg">
              <p className="font-display text-lg font-semibold text-ruby-600">Up to 15% off</p>
              <p className="text-[10px] uppercase tracking-widest text-ink-soft">{OFFER_NAME}</p>
            </div>
          </div>
        </div>
      </section>

      {/* VALUE PROPS */}
      <section className="border-y border-blush-200 bg-white">
        <div className="container-x grid grid-cols-2 gap-6 py-6 text-sm md:grid-cols-4">
          {[
            { i: TruckIcon, t: "Ships all over India", s: `Free above ₹${SHIPPING.freeAbove.toLocaleString("en-IN")}` },
            { i: ShieldIcon, t: "Secure payments", s: "UPI, cards & net banking" },
            { i: CashIcon, t: "Easy size exchange", s: `Within ${POLICY.exchangeDays} days of delivery` },
            { i: SparkIcon, t: "Handpicked styles", s: "New drops every week" },
          ].map(({ i: I, t, s }) => (
            <div key={t} className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-blush-100 text-terra-600"><I /></span>
              <div><p className="font-medium">{t}</p><p className="text-xs text-ink-soft">{s}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      {categories.length > 0 && (
        <section className="container-x mt-20">
          <div className="text-center">
            <p className="eyebrow">Curated for you</p>
            <h2 className="h-display mt-2 text-4xl sm:text-5xl">Shop by Category</h2>
          </div>
          <div className="-mx-4 mt-10 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6 [scrollbar-width:none]">
            {categories.map((c) => {
              const img = c.image || c.products[0]?.images[0];
              return (
                <Link key={c.id} href={`/category/${c.slug}`} className="group w-32 shrink-0 snap-start text-center sm:w-auto">
                  <div className="relative aspect-[3/4] overflow-hidden rounded-t-full border border-blush-200 bg-blush-100">
                    {img ? <Image src={img} alt={c.name} fill sizes="(max-width:640px) 128px, 16vw" className="object-cover transition duration-700 group-hover:scale-105" /> : <div className="texture absolute inset-0" />}
                  </div>
                  <p className="mt-3 font-display text-lg font-semibold group-hover:text-ruby-600">{c.name}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* NEW IN */}
      {newIn.length > 0 && (
        <section className="container-x mt-20">
          <div className="mb-8 flex items-end justify-between">
            <div><p className="eyebrow">Just landed</p><h2 className="h-display mt-2 text-4xl sm:text-5xl">New Arrivals</h2></div>
            <Link href="/shop?sort=new" className="hidden items-center gap-1 text-sm font-medium text-terra-600 hover:text-ruby-600 sm:flex">View all <ChevronRight className="size-4" /></Link>
          </div>
          <ProductGrid products={newIn} priorityCount={4} />
          <Link href="/shop?sort=new" className="btn-outline mx-auto mt-10 flex w-fit sm:hidden">View all</Link>
        </section>
      )}

      {/* OFFER */}
      <section className="container-x mt-24">
        <div className="relative overflow-hidden rounded-3xl bg-terra-600 px-6 py-12 text-center text-white sm:px-12">
          <div className="texture absolute inset-0 opacity-25 mix-blend-overlay" aria-hidden />
          <div className="relative">
            <p className="text-[11px] uppercase tracking-[.3em] text-gold-300">Limited time</p>
            <h2 className="h-display mt-3 text-4xl sm:text-5xl">The {OFFER_NAME}</h2>
            <p className="mx-auto mt-3 max-w-md text-blush-100/90">Shop more, save more — applied automatically in your bag.</p>
            <div className="mx-auto mt-8 flex max-w-md justify-center gap-4">
              {OFFER_TIERS.filter((t) => t.percent > 0).reverse().map((t) => (
                <div key={t.minQty} className="flex-1 rounded-2xl border border-white/25 bg-white/10 px-4 py-5 backdrop-blur">
                  <p className="font-display text-4xl font-semibold text-gold-300">{t.percent}%</p>
                  <p className="mt-1 text-xs uppercase tracking-widest">off on {t.minQty}{t.minQty >= 3 ? "+" : ""} pieces</p>
                </div>
              ))}
            </div>
            <Link href="/shop" className="btn mt-8 bg-white text-ruby-700 hover:bg-blush-100">Shop the offer</Link>
          </div>
        </div>
      </section>

      {/* FEATURED */}
      {featured.length > 0 && (
        <section className="container-x mt-24">
          <div className="mb-8 text-center"><p className="eyebrow">Loved by our besties</p><h2 className="h-display mt-2 text-4xl sm:text-5xl">Bestsellers</h2></div>
          <ProductGrid products={featured} />
        </section>
      )}

      {/* VISIT + INSTAGRAM */}
      <section className="container-x mt-24 grid gap-5 md:grid-cols-2">
        <a href={BRAND.instagram} target="_blank" rel="noopener noreferrer" className="group relative overflow-hidden rounded-3xl bg-ink p-8 text-blush-50 sm:p-10">
          <InstagramIcon className="size-8 text-gold-400" />
          <h3 className="h-display mt-6 text-3xl sm:text-4xl">Join the Bestie gang</h3>
          <p className="mt-2 max-w-sm text-blush-200/80">{settings.instagramNote}</p>
          <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-gold-300 group-hover:gap-2 transition-all">{BRAND.instagramHandle} <ChevronRight className="size-4" /></span>
        </a>
        <a href={BRAND.mapsUrl} target="_blank" rel="noopener noreferrer" className="texture group relative overflow-hidden rounded-3xl border border-blush-200 p-8 sm:p-10">
          <PinIcon className="size-8 text-ruby-600" />
          <h3 className="h-display mt-6 text-3xl sm:text-4xl">Visit our store</h3>
          <p className="mt-2 max-w-sm text-ink-soft">Try on the latest collection at our Coimbatore boutique. Call {BRAND.phone}.</p>
          <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-terra-600 group-hover:gap-2 transition-all">Get directions <ChevronRight className="size-4" /></span>
        </a>
      </section>

      <RecentlyViewed />

      <section className="container-x mt-24">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="h-display text-4xl">Be the first to know</h2>
          <p className="mt-2 text-ink-soft">New arrivals, restocks and member-only offers.</p>
          <div className="mx-auto mt-6 max-w-md text-left"><Newsletter /></div>
        </div>
      </section>
    </>
  );
}
