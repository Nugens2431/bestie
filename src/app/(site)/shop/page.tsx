import type { Metadata } from "next";
import ShopView from "@/components/site/ShopView";
import type { ShopParams } from "@/lib/queries";

export const metadata: Metadata = { title: "Shop Women's Clothing", description: "Kurtis, kurti sets, co-ords, gowns and more from Bestie Coimbatore." };

export default async function ShopPage({ searchParams }: { searchParams: Promise<ShopParams> }) {
  const params = await searchParams;
  return <ShopView params={params} basePath="/shop" title={params.q ? `Results for “${params.q}”` : "Shop All"} subtitle={params.q ? null : "Handpicked everyday & festive wear, made for you."} />;
}
