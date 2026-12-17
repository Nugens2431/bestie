import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { signOut } from "@/lib/auth";
import AdminNav from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Admin", template: "%s · Bestie Admin" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const [pending, unread] = await Promise.all([
    prisma.order.count({ where: { status: "CONFIRMED" } }),
    prisma.contactMessage.count({ where: { handled: false } }),
  ]);
  return (
    <div className="min-h-screen bg-blush-100/60 lg:flex">
      <AdminNav pendingOrders={pending} unread={unread} />
      <div className="min-w-0 flex-1">
        <header className="hidden items-center justify-end gap-4 border-b border-blush-200 bg-white px-8 py-3 text-sm lg:flex">
          <span className="text-ink-soft">{session.user.email}</span>
          <form action={async () => { "use server"; await signOut({ redirectTo: "/admin/login" }); }}><button className="text-ruby-600 hover:underline">Log out</button></form>
        </header>
        <div className="p-4 sm:p-6 lg:p-8">{children}</div>
      </div>
    </div>
  );
}
