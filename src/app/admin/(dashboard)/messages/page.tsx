import { prisma } from "@/lib/prisma";
import { fmtDate, waLink } from "@/lib/format";
import { deleteMessage, toggleMessage } from "@/app/admin/actions";
import { PageHead } from "@/components/admin/ui";

export const metadata = { title: "Messages" };

export default async function Messages() {
  const msgs = await prisma.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 200 });
  return (
    <>
      <PageHead title="Messages" />
      <ul className="space-y-3">
        {msgs.map((m) => (
          <li key={m.id} className={`card p-5 ${m.handled ? "opacity-60" : ""}`}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
              <b>{m.name}</b>
              {m.phone && <a href={waLink(m.phone.replace(/\D/g, "").length === 10 ? `91${m.phone.replace(/\D/g, "")}` : m.phone.replace(/\D/g, ""), `Hi ${m.name}, this is Bestie.`)} target="_blank" rel="noopener noreferrer" className="text-terra-600">{m.phone}</a>}
              {m.email && <a href={`mailto:${m.email}`} className="text-terra-600">{m.email}</a>}
              <span className="ml-auto text-xs text-ink-soft">{fmtDate(m.createdAt)}</span>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm">{m.message}</p>
            <div className="mt-3 flex gap-4 text-xs">
              <form action={toggleMessage}><input type="hidden" name="id" value={m.id} /><button className="text-terra-600">{m.handled ? "Mark as new" : "Mark handled"}</button></form>
              <form action={deleteMessage}><input type="hidden" name="id" value={m.id} /><button className="text-ruby-600">Delete</button></form>
            </div>
          </li>
        ))}
        {!msgs.length && <li className="card p-10 text-center text-ink-soft">No messages yet.</li>}
      </ul>
    </>
  );
}
