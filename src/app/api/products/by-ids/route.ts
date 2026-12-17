import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productCardSelect } from "@/lib/queries";

export async function POST(req: Request) {
  const { ids } = (await req.json().catch(() => ({}))) as { ids?: unknown };
  const list = Array.isArray(ids) ? ids.filter((x): x is string => typeof x === "string").slice(0, 60) : [];
  if (!list.length) return NextResponse.json({ products: [] });
  const products = await prisma.product.findMany({ where: { id: { in: list }, active: true }, select: productCardSelect });
  const order = new Map(list.map((id, i) => [id, i]));
  products.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
  return NextResponse.json({ products });
}
