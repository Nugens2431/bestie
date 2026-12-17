import { prisma } from "@/lib/prisma";
import { deleteCategory } from "@/app/admin/actions";
import CategoryForm from "@/components/admin/CategoryForm";
import CategoryRow from "@/components/admin/CategoryRow";
import ConfirmButton from "@/components/admin/ConfirmButton";
import { PageHead } from "@/components/admin/ui";

export const metadata = { title: "Categories" };

export default async function Categories() {
  const cats = await prisma.category.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHead title="Categories" />
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <ul className="space-y-3">
          {cats.map((c) => (
            <CategoryRow key={c.id} c={c} deleteSlot={
              <form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><ConfirmButton message={`Delete “${c.name}”? Its products will become uncategorised.`} className="text-ruby-600">Delete</ConfirmButton></form>
            } />
          ))}
          {!cats.length && <li className="card p-8 text-center text-ink-soft">No categories yet.</li>}
        </ul>
        <section className="card h-fit p-5"><h2 className="mb-4 font-display text-2xl font-semibold">Add category</h2><CategoryForm /></section>
      </div>
    </>
  );
}
