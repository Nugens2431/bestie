import { isAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { orderNo } from "@/lib/format";

const csvCell = (v: unknown) => {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@]/.test(s)) s = `'${s}`; // CSV-injection guard
  return `"${s.replace(/"/g, '""')}"`;
};
const toCsv = (rows: unknown[][]) => rows.map((r) => r.map(csvCell).join(",")).join("\n");

export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response("Unauthorized", { status: 401 });
  const type = new URL(req.url).searchParams.get("type");
  let csv = "";
  if (type === "orders") {
    const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" }, include: { items: true } });
    csv = toCsv([
      ["Order", "Date", "Customer", "Email", "Phone", "Address", "City", "State", "Pincode", "Items", "Subtotal", "Discount", "Shipping", "Total", "Payment status", "Status", "Tracking"],
      ...orders.map((o) => [
        orderNo(o.orderNumber), o.createdAt.toISOString(), o.customerName, o.email, o.phone, [o.line1, o.line2].filter(Boolean).join(", "),
        o.city, o.state, o.pincode, o.items.map((i) => `${i.name}${i.size ? ` (${i.size})` : ""} x${i.quantity}`).join("; "),
        o.subtotal, o.discount, o.shipping, o.total, o.paymentStatus, o.status, o.trackingNumber,
      ]),
    ]);
  } else if (type === "customers") {
    const orders = await prisma.order.groupBy({ by: ["email"], _count: true, _sum: { total: true }, _max: { createdAt: true }, where: { status: { not: "CANCELLED" } } });
    const latest = await prisma.order.findMany({ distinct: ["email"], orderBy: { createdAt: "desc" }, select: { email: true, customerName: true, phone: true, city: true, state: true } });
    const info = new Map(latest.map((l) => [l.email, l]));
    csv = toCsv([
      ["Name", "Email", "Phone", "City", "State", "Orders", "Total spent", "Last order"],
      ...orders.map((g) => {
        const i = info.get(g.email);
        return [i?.customerName, g.email, i?.phone, i?.city, i?.state, g._count, g._sum.total ?? 0, g._max.createdAt?.toISOString()];
      }),
    ]);
  } else if (type === "subscribers") {
    const subs = await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" } });
    csv = toCsv([["Email", "Subscribed"], ...subs.map((s) => [s.email, s.createdAt.toISOString()])]);
  } else {
    return new Response("Unknown type", { status: 400 });
  }
  return new Response("﻿" + csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="bestie-${type}-${new Date().toISOString().slice(0, 10)}.csv"` },
  });
}
