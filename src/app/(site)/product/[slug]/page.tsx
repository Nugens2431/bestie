import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { productCardSelect } from "@/lib/queries";
import { BRAND, OFFER_NAME, POLICY, SHIPPING } from "@/lib/constants";
import { inr } from "@/lib/format";
import ProductGallery from "@/components/site/ProductGallery";
import AddToCartForm from "@/components/site/AddToCartForm";
import Accordion from "@/components/site/Accordion";
import ProductGrid from "@/components/site/ProductGrid";
import ViewTracker from "@/components/site/ViewTracker";
import RecentlyViewed from "@/components/site/RecentlyViewed";
import { CashIcon, TruckIcon } from "@/components/ui/Icons";

type Props = { params: Promise<{ slug: string }> };

const getProduct = (slug: string) => prisma.product.findUnique({ where: { slug }, include: { category: true } });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug).catch(() => null);
  if (!p) return {};
  const desc = (p.description || `${p.name} — shop online at Bestie, Coimbatore.`).slice(0, 155);
  return { title: p.name, description: desc, alternates: { canonical: `/product/${slug}` }, openGraph: { title: p.name, description: desc, images: p.images.slice(0, 1) } };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p || !p.active) notFound();
  const related = await prisma.product.findMany({
    where: { active: true, id: { not: p.id }, ...(p.categoryId ? { categoryId: p.categoryId } : {}) },
    take: 4, orderBy: { createdAt: "desc" }, select: productCardSelect,
  });
  const off = p.compareAtPrice && p.compareAtPrice > p.price ? Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100) : 0;
  const imgs = p.images.map((src) => (src.startsWith("http") ? src : `${BRAND.siteUrl}${src}`));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: imgs,
    description: p.description || p.name,
    sku: p.id,
    brand: { "@type": "Brand", name: BRAND.name },
    offers: {
      "@type": "Offer",
      url: `${BRAND.siteUrl}/product/${p.slug}`,
      priceCurrency: "INR",
      price: p.price,
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return (
    <div className="container-x pt-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ViewTracker id={p.id} />
      <nav className="mb-5 text-xs text-ink-soft" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-ink">Home</Link> /{" "}
        {p.category ? <Link href={`/category/${p.category.slug}`} className="hover:text-ink">{p.category.name}</Link> : <Link href="/shop">Shop</Link>} / <span className="text-ink">{p.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <ProductGallery images={p.images} name={p.name} />
        <div className="lg:sticky lg:top-28 lg:self-start">
          {p.category && <p className="eyebrow">{p.category.name}</p>}
          <h1 className="h-display mt-2 text-3xl sm:text-4xl">{p.name}</h1>
          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-semibold">{inr(p.price)}</span>
            {off > 0 && <><span className="text-ink-soft line-through">{inr(p.compareAtPrice!)}</span><span className="rounded-full bg-ruby-600/10 px-2.5 py-0.5 text-xs font-semibold text-ruby-600">{off}% OFF</span></>}
          </div>
          <p className="mt-1 text-xs text-ink-soft">Inclusive of all taxes · Extra 10–15% off with the {OFFER_NAME}</p>
          <div className="gold-rule my-6" />
          <Suspense>
            <AddToCartForm p={{ id: p.id, slug: p.slug, name: p.name, price: p.price, images: p.images, sizes: p.sizes, colors: p.colors, stock: p.stock }} />
          </Suspense>
          <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
            <div className="flex items-center gap-2 rounded-xl bg-blush-100 p-3"><TruckIcon className="size-5 text-terra-600" />Ships in {POLICY.dispatchDays}, all over India</div>
            <div className="flex items-center gap-2 rounded-xl bg-blush-100 p-3"><CashIcon className="size-5 text-terra-600" />Size exchange within {POLICY.exchangeDays} days</div>
          </div>
          <div className="mt-6 border-t border-blush-200">
            {p.description && <Accordion title="Description" defaultOpen><p className="whitespace-pre-line">{p.description}</p></Accordion>}
            {(p.specifications || p.fabric) && (
              <Accordion title="Fabric & Specifications">
                {p.fabric && <p><b className="text-ink">Fabric:</b> {p.fabric}</p>}
                {p.specifications && <p className="mt-1 whitespace-pre-line">{p.specifications}</p>}
              </Accordion>
            )}
            <Accordion title="Shipping & Exchange">
              <p>Dispatched in {POLICY.dispatchDays}. Free shipping in Tamil Nadu and on orders above ₹{SHIPPING.freeAbove.toLocaleString("en-IN")}; ₹{SHIPPING.otherStates} elsewhere in India. Prepaid orders only — Cash on Delivery is not available. Size exchange within {POLICY.exchangeDays} days of delivery — see our <Link href="/returns" className="underline">exchange policy</Link>.</p>
            </Accordion>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="h-display mb-8 text-3xl sm:text-4xl">You may also love</h2>
          <ProductGrid products={related} />
        </section>
      )}
      <RecentlyViewed excludeId={p.id} />
    </div>
  );
}
