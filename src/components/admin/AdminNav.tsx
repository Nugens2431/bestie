"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CloseIcon, MenuIcon } from "@/components/ui/Icons";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/subscribers", label: "Subscribers" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminNav({ pendingOrders, unread }: { pendingOrders: number; unread: number }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const badge = (href: string) => (href === "/admin/orders" ? pendingOrders : href === "/admin/messages" ? unread : 0);
  const nav = (
    <nav className="flex flex-col gap-1 p-3">
      {links.map((l) => {
        const active = l.href === "/admin" ? path === "/admin" : path.startsWith(l.href);
        const b = badge(l.href);
        return (
          <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm transition ${active ? "bg-ruby-600 text-white" : "text-blush-100/80 hover:bg-white/10 hover:text-white"}`}>
            {l.label}
            {b > 0 && <span className={`rounded-full px-2 text-[11px] ${active ? "bg-white/25" : "bg-gold-500 text-ink"}`}>{b}</span>}
          </Link>
        );
      })}
      <Link href="/" target="_blank" className="mt-4 rounded-xl px-4 py-2.5 text-sm text-gold-300 hover:bg-white/10">View store ↗</Link>
    </nav>
  );
  return (
    <>
      <div className="sticky top-0 z-30 flex items-center gap-3 bg-ink px-4 py-3 text-white lg:hidden">
        <button onClick={() => setOpen(true)} aria-label="Menu"><MenuIcon /></button>
        <span className="h-display text-xl">Bestie Admin</span>
      </div>
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-ink lg:flex">
        <div className="flex items-center gap-2 px-6 py-6"><span className="grid size-9 place-items-center rounded-full bg-blush-50"><Image src="/brand/logo.png" alt="" width={26} height={24} /></span><span className="h-display text-2xl text-blush-50">Bestie</span></div>
        {nav}
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-ink">
            <div className="flex justify-end p-3"><button onClick={() => setOpen(false)} className="text-white" aria-label="Close"><CloseIcon /></button></div>
            {nav}
          </aside>
        </div>
      )}
    </>
  );
}
