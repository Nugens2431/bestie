import Link from "next/link";
import { prisma } from "@/lib/prisma";
import ProductForm from "@/components/admin/ProductForm";
import { PageHead } from "@/components/admin/ui";

export const metadata = { title: "New product" };

export default async function NewProduct() {
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } });
  return (
    <>
      <PageHead title="New product"><Link href="/admin/products" className="btn-outline !py-2.5">Back</Link></PageHead>
      <ProductForm categories={categories} />
    </>
  );
}
