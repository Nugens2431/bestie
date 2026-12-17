import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { fmtDate, inr, orderNo } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/constants";
import { Badge, PageHead, SearchBar, Table } from "@/components/admin/ui";

export const metadata = { title: "Orders" };

export default async function Orders({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const { q, status, page: pg } = await searchParams;
  const page = Math.max(1, Number(pg) || 1);
  const where: Prisma.OrderWhereInput = {};
  if (status && (ORDER_STATUSES as readonly string[]).includes(status)) where.status = status as (typeof ORDER_STATUSES)[number];
  else where.status = { not: "PENDING" }; // hide abandoned online checkouts by default
  if (status === "ALL") delete where.status;
  if (q) {
    const n = Number(q.replace(/\D/g, ""));
    where.OR = [
      { customerName: { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      ...(n ? [{ orderNumber: n }] : []),
    ];
  }
  const [orders, total] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 50, skip: (page - 1) * 50, include: { _count: { select: { items: true } } } }),
    prisma.order.count({ where }),
  ]);
  const tabs = [{ v: "", l: "Active" }, ...ORDER_STATUSES.map((s) => ({ v: s, l: s[0] + s.slice(1).toLowerCase() })), { v: "ALL", l: "All incl. unpaid" }];

  return (
    <>
      <PageHead title="Orders"><a href="/api/admin/export?type=orders" className="btn-outline !py-2.5">Export CSV</a></PageHead>
      <div className="-mx-1 mb-4 flex gap-1 overflow-x-auto px-1 text-sm [scrollbar-width:none]">
        {tabs.map((t) => (
          <Link key={t.v} href={`/admin/orders${t.v ? `?status=${t.v}` : ""}`} className={`shrink-0 rounded-full px-4 py-1.5 ${(status ?? "") === t.v ? "bg-ink text-white" : "bg-white hover:bg-blush-200"}`}>{t.l}</Link>
        ))}
      </div>
      <SearchBar placeholder="Order no, name, phone, email…" defaultValue={q} extra={status ? <input type="hidden" name="status" value={status} /> : null} />
      <Table head={["Order", "Date", "Customer", "Items", "Payment", "Status", "Total"]}>
        {orders.map((o) => (
          <tr key={o.id} className="hover:bg-blush-50">
            <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} className="font-medium text-ruby-600">{orderNo(o.orderNumber)}</Link></td>
            <td className="px-4 py-3 text-xs text-ink-soft">{fmtDate(o.createdAt)}</td>
            <td className="px-4 py-3">{o.customerName}<div className="text-xs text-ink-soft">{o.phone} · {o.city}</div></td>
            <td className="px-4 py-3">{o._count.items}</td>
            <td className="px-4 py-3 space-x-1"><Badge v={o.paymentStatus} /></td>
            <td className="px-4 py-3"><Badge v={o.status} /></td>
            <td className="px-4 py-3 font-medium">{inr(o.total)}</td>
          </tr>
        ))}
        {!orders.length && <tr><td colSpan={7} className="px-4 py-12 text-center text-ink-soft">No orders found.</td></tr>}
      </Table>
      {total > 50 && (
        <div className="mt-4 flex justify-between text-sm">
          {page > 1 ? <Link href={`?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), page: String(page - 1) })}`} className="btn-outline !py-2">← Newer</Link> : <span />}
          {page * 50 < total && <Link href={`?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), page: String(page + 1) })}`} className="btn-outline !py-2">Older →</Link>}
        </div>
      )}
    </>
  );
}
