import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { fmtDate, inr } from "@/lib/format";
import { PageHead, SearchBar, Table } from "@/components/admin/ui";

export const metadata = { title: "Customers" };

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const match = q ? { OR: [{ customerName: { contains: q, mode: "insensitive" as const } }, { email: { contains: q, mode: "insensitive" as const } }, { phone: { contains: q } }] } : {};
  const valid = { status: { notIn: ["PENDING", "CANCELLED"] as ("PENDING" | "CANCELLED")[] } };

  const [groups, latest, accounts] = await Promise.all([
    prisma.order.groupBy({ by: ["email"], where: { ...valid, ...match }, _count: true, _sum: { total: true }, _max: { createdAt: true }, orderBy: { _max: { createdAt: "desc" } }, take: 500 }),
    prisma.order.findMany({ where: { ...valid, ...match }, distinct: ["email"], orderBy: { createdAt: "desc" }, select: { email: true, customerName: true, phone: true, city: true, state: true } }),
    prisma.user.findMany({ where: { role: "CUSTOMER" }, select: { email: true } }),
  ]);
  const info = new Map(latest.map((l) => [l.email, l]));
  const registered = new Set(accounts.map((a) => a.email));

  return (
    <>
      <PageHead title="Customers"><a href="/api/admin/export?type=customers" className="btn-outline !py-2.5">Export CSV</a></PageHead>
      <p className="mb-4 text-sm text-ink-soft">{groups.length} buying customers · {accounts.length} registered accounts</p>
      <SearchBar placeholder="Name, email or phone…" defaultValue={q} />
      <Table head={["Customer", "Contact", "Location", "Orders", "Spent", "Last order"]}>
        {groups.map((g) => {
          const i = info.get(g.email);
          return (
            <tr key={g.email} className="hover:bg-blush-50">
              <td className="px-4 py-3"><Link href={`/admin/orders?q=${encodeURIComponent(g.email)}&status=ALL`} className="font-medium hover:text-ruby-600">{i?.customerName}</Link>{registered.has(g.email) && <span className="ml-2 rounded-full bg-gold-300/50 px-2 text-[10px]">Account</span>}</td>
              <td className="px-4 py-3 text-xs">{i?.phone}<div className="text-ink-soft">{g.email}</div></td>
              <td className="px-4 py-3 text-ink-soft">{i?.city}, {i?.state}</td>
              <td className="px-4 py-3">{g._count}</td>
              <td className="px-4 py-3 font-medium">{inr(g._sum.total ?? 0)}</td>
              <td className="px-4 py-3 text-xs text-ink-soft">{g._max.createdAt ? fmtDate(g._max.createdAt) : "—"}</td>
            </tr>
          );
        })}
        {!groups.length && <tr><td colSpan={6} className="px-4 py-12 text-center text-ink-soft">No customers yet.</td></tr>}
      </Table>
    </>
  );
}
