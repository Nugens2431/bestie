import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fmtDate, inr, orderNo } from "@/lib/format";
import AddressBook from "@/components/site/AddressBook";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

const badge: Record<string, string> = {
  PENDING: "bg-blush-200 text-ink", CONFIRMED: "bg-gold-300/50 text-ink", PACKED: "bg-gold-300/50 text-ink",
  SHIPPED: "bg-terra-500/15 text-terra-700", DELIVERED: "bg-emerald-100 text-emerald-800", CANCELLED: "bg-ruby-600/10 text-ruby-700",
};

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user) redirect("/login?next=/account");
  const orders = await prisma.order.findMany({
    where: { OR: [{ userId: session.user.id }, { email: session.user.email ?? "__none__" }] },
    orderBy: { createdAt: "desc" }, include: { items: true }, take: 50,
  });

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">My account</p><h1 className="h-display mt-1 text-4xl">Hi, {session.user.name?.split(" ")[0] || "bestie"}!</h1></div>
        <div className="flex gap-2">
          {session.user.role === "ADMIN" && <Link href="/admin" className="btn-outline !py-2">Admin panel</Link>}
          <form action={async () => { "use server"; await signOut({ redirectTo: "/" }); }}><button className="btn-outline !py-2">Log out</button></form>
        </div>
      </div>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_360px]">
        <section>
          <h2 className="h-display mb-4 text-2xl">My orders</h2>
          {orders.length === 0 ? (
            <div className="card p-8 text-center text-ink-soft">No orders yet. <Link href="/shop" className="text-ruby-600 underline">Start shopping</Link></div>
          ) : (
            <ul className="space-y-3">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/order/${o.id}`} className="card flex flex-wrap items-center gap-x-6 gap-y-2 p-5 transition hover:border-terra-400">
                    <span className="font-medium">{orderNo(o.orderNumber)}</span>
                    <span className="text-sm text-ink-soft">{fmtDate(o.createdAt)}</span>
                    <span className="text-sm text-ink-soft">{o.items.reduce((s, i) => s + i.quantity, 0)} items</span>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${badge[o.status]}`}>{o.status}</span>
                    {o.trackingNumber && <span className="text-xs">Tracking: {o.courier} {o.trackingNumber}</span>}
                    <span className="ml-auto font-semibold">{inr(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="h-display mb-4 text-2xl">Saved addresses</h2>
          <AddressBook />
        </section>
      </div>
    </div>
  );
}
