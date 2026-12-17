import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL }) });

const categories = [
  { name: "Kurtis", slug: "kurtis", description: "Everyday & festive kurtis" },
  { name: "Kurti Sets", slug: "kurti-sets", description: "Kurti, pant & dupatta sets" },
  { name: "Co-ord Sets", slug: "co-ord-sets", description: "Matching sets for easy style" },
  { name: "Tops & Tunics", slug: "tops-tunics", description: "Casual and office-ready tops" },
  { name: "Gowns", slug: "gowns", description: "Anarkalis and flowy gowns" },
  { name: "Bottoms & Dupattas", slug: "bottoms-dupattas", description: "Pants, palazzos and dupattas" },
];

async function main() {
  const email = (process.env.ADMIN_EMAIL || "").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD");
  await prisma.user.upsert({
    where: { email },
    update: { role: "ADMIN", passwordHash: await bcrypt.hash(password, 10) },
    create: { email, name: "Bestie Admin", role: "ADMIN", passwordHash: await bcrypt.hash(password, 10) },
  });

  for (const [i, c] of categories.entries()) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: { ...c, sortOrder: i } });
  }

  if (process.env.SEED_SAMPLE === "1") {
    const cats = await prisma.category.findMany();
    const cat = (slug: string) => cats.find((c) => c.slug === slug)?.id;
    const samples = [
      { name: "Maroon Chikankari Straight Kurti", slug: "maroon-chikankari-kurti", price: 1199, compareAtPrice: 1599, categoryId: cat("kurtis"), fabric: "Rayon", colors: ["Maroon"], featured: true },
      { name: "Navy Embroidered A-Line Kurti", slug: "navy-embroidered-a-line-kurti", price: 999, compareAtPrice: 1299, categoryId: cat("kurtis"), fabric: "Cotton", colors: ["Navy"], featured: true },
      { name: "Blush Floral Kurti Set", slug: "blush-floral-kurti-set", price: 1899, compareAtPrice: 2399, categoryId: cat("kurti-sets"), fabric: "Muslin", colors: ["Blush"], featured: true },
      { name: "Terracotta Linen Co-ord Set", slug: "terracotta-linen-co-ord", price: 1699, categoryId: cat("co-ord-sets"), fabric: "Linen blend", colors: ["Terracotta"] },
      { name: "Ivory Gold-Print Tunic", slug: "ivory-gold-print-tunic", price: 799, categoryId: cat("tops-tunics"), fabric: "Cotton", colors: ["Ivory"] },
      { name: "Wine Anarkali Gown", slug: "wine-anarkali-gown", price: 2499, compareAtPrice: 2999, categoryId: cat("gowns"), fabric: "Georgette", colors: ["Wine"], featured: true },
    ];
    for (const [i, s] of samples.entries()) {
      await prisma.product.upsert({
        where: { slug: s.slug },
        update: {},
        create: {
          ...s,
          description: "Soft, breathable and beautifully finished — an easy favourite from the Bestie studio in Coimbatore.",
          specifications: "Fit: Regular\nLength: Calf length\nWash: Gentle hand wash, dry in shade",
          stock: 10,
          sizes: ["S", "M", "L", "XL", "XXL"],
          images: [`/placeholder/p${(i % 6) + 1}.svg`],
        },
      });
    }
  }
  console.log("Seed complete");
}

main().finally(() => prisma.$disconnect());
