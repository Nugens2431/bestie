"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { slugify } from "@/lib/format";
import { sendStatusEmail } from "@/lib/email";
import { ORDER_STATUSES } from "@/lib/constants";
import { SETTING_DEFAULTS, type SettingKey } from "@/lib/settings";

export type ActionState = { error?: string; ok?: boolean } | undefined;

const list = (v: FormDataEntryValue | null) => String(v ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const int = (v: FormDataEntryValue | null) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? n : NaN;
};

const safeJson = (v: FormDataEntryValue | null): unknown => {
  try {
    return JSON.parse(String(v || "[]"));
  } catch {
    return [];
  }
};

const productSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(150),
  slug: z.string().trim().max(160),
  description: z.string().max(5000),
  specifications: z.string().max(5000),
  price: z.number().int().positive("Price must be greater than 0"),
  compareAtPrice: z.number().int().nonnegative().nullable(),
  stock: z.number().int().min(0, "Stock can't be negative"),
  fabric: z.string().max(100),
  categoryId: z.string().nullable(),
  images: z.array(z.string().max(1000)).max(12),
  sizes: z.array(z.string().max(20)).max(15),
  colors: z.array(z.string().max(40)).max(15),
  featured: z.boolean(),
  isNew: z.boolean(),
  active: z.boolean(),
});

function readProduct(fd: FormData) {
  const cmp = String(fd.get("compareAtPrice") ?? "").trim();
  return productSchema.safeParse({
    name: String(fd.get("name") ?? ""),
    slug: String(fd.get("slug") ?? ""),
    description: String(fd.get("description") ?? ""),
    specifications: String(fd.get("specifications") ?? ""),
    price: int(fd.get("price")),
    compareAtPrice: cmp ? int(cmp) : null,
    stock: int(fd.get("stock")),
    fabric: String(fd.get("fabric") ?? ""),
    categoryId: String(fd.get("categoryId") ?? "") || null,
    images: safeJson(fd.get("images")),
    sizes: fd.getAll("sizes").map(String),
    colors: list(fd.get("colors")),
    featured: fd.get("featured") === "on",
    isNew: fd.get("isNew") === "on",
    active: fd.get("active") === "on",
  });
}

async function uniqueSlug(base: string, excludeId?: string) {
  const root = slugify(base) || "product";
  let slug = root;
  for (let i = 2; await prisma.product.findFirst({ where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) } }); i++) slug = `${root}-${i}`;
  return slug;
}

export async function saveProduct(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(fd.get("id") ?? "") || undefined;
  const parsed = readProduct(fd);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Please check the form" };
  const d = parsed.data;
  if (d.compareAtPrice !== null && d.compareAtPrice > 0 && d.compareAtPrice <= d.price) return { error: "MRP must be higher than the selling price (or leave it empty)" };
  const slug = await uniqueSlug(d.slug || d.name, id);
  const data = {
    ...d, slug, compareAtPrice: d.compareAtPrice || null, description: d.description || null, specifications: d.specifications || null, fabric: d.fabric || null,
  };
  if (id) await prisma.product.update({ where: { id }, data });
  else await prisma.product.create({ data });
  revalidatePath("/", "layout");
  redirect("/admin/products?saved=1");
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const used = await prisma.orderItem.count({ where: { productId: id } });
  // Keep products that appear in orders — just hide them.
  if (used) await prisma.product.update({ where: { id }, data: { active: false } });
  else await prisma.product.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function toggleProduct(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const field = String(fd.get("field"));
  if (field !== "active" && field !== "featured") return;
  const p = await prisma.product.findUnique({ where: { id }, select: { active: true, featured: true } });
  if (!p) return;
  await prisma.product.update({ where: { id }, data: { [field]: !p[field] } });
  revalidatePath("/admin/products");
}

export async function quickStock(fd: FormData) {
  await requireAdmin();
  const stock = int(fd.get("stock"));
  if (!(stock >= 0)) return;
  await prisma.product.update({ where: { id: String(fd.get("id")) }, data: { stock } });
  revalidatePath("/admin/products");
}

const catSchema = z.object({ name: z.string().trim().min(2).max(80), description: z.string().max(300), image: z.string().max(1000), sortOrder: z.number().int() });

export async function saveCategory(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(fd.get("id") ?? "") || undefined;
  const p = catSchema.safeParse({ name: String(fd.get("name") ?? ""), description: String(fd.get("description") ?? ""), image: String(fd.get("image") ?? ""), sortOrder: int(fd.get("sortOrder")) || 0 });
  if (!p.success) return { error: "Category name is required" };
  const slug = slugify(String(fd.get("slug") || p.data.name));
  const clash = await prisma.category.findFirst({ where: { slug, ...(id ? { id: { not: id } } : {}) } });
  if (clash) return { error: "Another category already uses this name/slug" };
  const data = { ...p.data, slug, description: p.data.description || null, image: p.data.image || null, active: fd.get("active") !== "off" };
  if (id) await prisma.category.update({ where: { id }, data });
  else await prisma.category.create({ data });
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteCategory(fd: FormData) {
  await requireAdmin();
  await prisma.category.delete({ where: { id: String(fd.get("id")) } });
  revalidatePath("/", "layout");
}

export async function updateOrder(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(fd.get("id"));
  const status = String(fd.get("status")) as (typeof ORDER_STATUSES)[number];
  if (!ORDER_STATUSES.includes(status)) return { error: "Invalid status" };
  const before = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!before) return { error: "Order not found" };

  const paymentStatus = String(fd.get("paymentStatus") || before.paymentStatus) as "PENDING" | "PAID" | "FAILED" | "REFUNDED";
  const trackingNumber = String(fd.get("trackingNumber") ?? "").trim() || null;
  const courier = String(fd.get("courier") ?? "").trim() || null;
  const adminNotes = String(fd.get("adminNotes") ?? "").trim() || null;

  await prisma.$transaction(async (tx) => {
    // Restock when cancelling an order that had reserved stock
    if (status === "CANCELLED" && before.status !== "CANCELLED" && before.status !== "PENDING") {
      for (const i of before.items) if (i.productId) await tx.product.updateMany({ where: { id: i.productId }, data: { stock: { increment: i.quantity } } });
    }
    await tx.order.update({ where: { id }, data: { status, paymentStatus, trackingNumber, courier, adminNotes } });
  });

  if (status !== before.status && fd.get("notify") === "on" && ["SHIPPED", "DELIVERED", "CANCELLED"].includes(status)) {
    await sendStatusEmail({ email: before.email, customerName: before.customerName, orderNumber: before.orderNumber, status, trackingNumber, courier });
  }
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  return { ok: true };
}

export async function toggleMessage(fd: FormData) {
  await requireAdmin();
  const id = String(fd.get("id"));
  const m = await prisma.contactMessage.findUnique({ where: { id } });
  if (m) await prisma.contactMessage.update({ where: { id }, data: { handled: !m.handled } });
  revalidatePath("/admin/messages");
}

export async function deleteMessage(fd: FormData) {
  await requireAdmin();
  await prisma.contactMessage.delete({ where: { id: String(fd.get("id")) } });
  revalidatePath("/admin/messages");
}

export async function saveSettings(_: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const keys = Object.keys(SETTING_DEFAULTS) as SettingKey[];
  await prisma.$transaction(
    keys.map((key) => {
      const value = String(fd.get(key) ?? "").trim().slice(0, 500) || SETTING_DEFAULTS[key];
      return prisma.setting.upsert({ where: { key }, create: { key, value }, update: { value } });
    }),
  );
  revalidatePath("/", "layout");
  return { ok: true };
}
