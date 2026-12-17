import { prisma } from "@/lib/prisma";
import { fmtDate } from "@/lib/format";
import { PageHead, Table } from "@/components/admin/ui";

export const metadata = { title: "Subscribers" };

export default async function Subscribers() {
  const subs = await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: 1000 });
  return (
    <>
      <PageHead title="Subscribers"><a href="/api/admin/export?type=subscribers" className="btn-outline !py-2.5">Export CSV</a></PageHead>
      <Table head={["Email", "Joined"]}>
        {subs.map((s) => <tr key={s.id}><td className="px-4 py-3">{s.email}</td><td className="px-4 py-3 text-xs text-ink-soft">{fmtDate(s.createdAt)}</td></tr>)}
        {!subs.length && <tr><td colSpan={2} className="px-4 py-12 text-center text-ink-soft">No subscribers yet.</td></tr>}
      </Table>
    </>
  );
}
