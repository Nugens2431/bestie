import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "./prisma";

export const productCardSelect = {
  id: true, name: true, slug: true, price: true, compareAtPrice: true, images: true, stock: true, isNew: true, sizes: true,
  category: { select: { name: true, slug: true } },
} satisfies Prisma.ProductSelect;

export type ProductCardData = Prisma.ProductGetPayload<{ select: typeof productCardSelect }>;

export async function getCategories() {
  return prisma.category.findMany({ where: { active: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
}

export type ShopParams = { q?: string; category?: string; sort?: string; min?: string; max?: string; size?: string; page?: string };
export const PAGE_SIZE = 24;

export async function getShopProducts(p: ShopParams) {
  const where: Prisma.ProductWhereInput = { active: true };
  if (p.category) where.category = { slug: p.category };
  if (p.q) where.OR = [{ name: { contains: p.q, mode: "insensitive" } }, { description: { contains: p.q, mode: "insensitive" } }, { fabric: { contains: p.q, mode: "insensitive" } }];
  const min = Number(p.min), max = Number(p.max);
  if (min > 0 || max > 0) where.price = { ...(min > 0 ? { gte: min } : {}), ...(max > 0 ? { lte: max } : {}) };
  if (p.size) where.sizes = { has: p.size };
  const orderBy: Prisma.ProductOrderByWithRelationInput =
    p.sort === "price-asc" ? { price: "asc" } : p.sort === "price-desc" ? { price: "desc" } : p.sort === "featured" ? { featured: "desc" } : { createdAt: "desc" };
  const page = Math.max(1, Number(p.page) || 1);
  const [products, total] = await Promise.all([
    prisma.product.findMany({ where, orderBy, select: productCardSelect, take: PAGE_SIZE, skip: (page - 1) * PAGE_SIZE }),
    prisma.product.count({ where }),
  ]);
  return { products, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}
