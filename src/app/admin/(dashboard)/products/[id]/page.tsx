import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { deleteProduct } from "@/app/admin/actions";
import ConfirmButton from "@/components/admin/ConfirmButton";
import ProductForm from "@/components/admin/ProductForm";
import { PageHead } from "@/components/admin/ui";

export const metadata = { title: "Edit product" };

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, name: true } }),
  ]);
  if (!product) notFound();
  return (
    <>
      <PageHead title="Edit product">
        <Link href={`/product/${product.slug}`} target="_blank" className="btn-outline !py-2.5">View ↗</Link>
        <form action={deleteProduct}><input type="hidden" name="id" value={product.id} /><ConfirmButton message="Delete this product? Products with past orders will be hidden instead." className="btn !py-2.5 border border-ruby-600/30 text-ruby-600 hover:bg-ruby-600 hover:text-white">Delete</ConfirmButton></form>
      </PageHead>
      <ProductForm product={product} categories={categories} />
    </>
  );
}
