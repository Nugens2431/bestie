import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ShopView from "@/components/site/ShopView";
import type { ShopParams } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<ShopParams> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await prisma.category.findUnique({ where: { slug } }).catch(() => null);
  if (!c) return {};
  return { title: `${c.name} for Women`, description: c.description || `Shop ${c.name} online at Bestie, Coimbatore. Shipping all over India.`, alternates: { canonical: `/category/${slug}` } };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const c = await prisma.category.findUnique({ where: { slug } });
  if (!c || !c.active) notFound();
  return <ShopView params={{ ...sp, category: slug }} basePath={`/category/${slug}`} title={c.name} subtitle={c.description} lockCategory />;
}
