"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { BagIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/ui/Icons";

type Cat = { name: string; slug: string };

export default function Header({ categories }: { categories: Cat[] }) {
  const { count, setOpen } = useCart();
  const { ids } = useWishlist();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [pathname]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (q.trim()) router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
  };

  const nav = [{ name: "New In", href: "/shop?sort=new" }, ...categories.slice(0, 5).map((c) => ({ name: c.name, href: `/category/${c.slug}` }))];

  return (
    <header className={`sticky top-0 z-40 border-b transition-colors ${scrolled ? "border-blush-200 bg-blush-50/90 backdrop-blur-md" : "border-transparent bg-blush-50"}`}>
      <div className="container-x flex h-16 items-center gap-3 lg:h-20">
        <button className="-ml-2 p-2 lg:hidden" onClick={() => setMenu(true)} aria-label="Open menu">
          <MenuIcon className="size-6" />
        </button>
        <Link href="/" className="flex items-center gap-2" aria-label="Bestie home">
          <Image src="/brand/logo.png" alt="" width={44} height={40} className="h-9 w-auto lg:h-11" priority />
          <span className="h-display text-2xl text-ruby-600 lg:text-[28px]">Bestie</span>
        </Link>

        <nav className="ml-8 hidden items-center gap-7 text-[13px] font-medium tracking-wide lg:flex" aria-label="Main">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="relative py-2 text-ink/80 transition hover:text-ruby-600 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-gold-500 after:transition hover:after:scale-x-100">
              {n.name}
            </Link>
          ))}
          <Link href="/shop" className="py-2 text-ink/80 hover:text-ruby-600">Shop All</Link>
        </nav>

        <div className="ml-auto flex items-center gap-0.5">
          <button className="p-2.5 hover:text-ruby-600" onClick={() => setSearch((v) => !v)} aria-label="Search" aria-expanded={search}>
            <SearchIcon />
          </button>
          <Link href="/account" className="hidden p-2.5 hover:text-ruby-600 sm:block" aria-label="Account">
            <UserIcon />
          </Link>
          <Link href="/wishlist" className="relative p-2.5 hover:text-ruby-600" aria-label={`Wishlist, ${ids.length} items`}>
            <HeartIcon />
            {ids.length > 0 && <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-terra-500 text-[10px] text-white">{ids.length}</span>}
          </Link>
          <button className="relative p-2.5 hover:text-ruby-600" onClick={() => setOpen(true)} aria-label={`Bag, ${count} items`}>
            <BagIcon />
            {count > 0 && <span className="absolute right-1 top-1 grid size-4 place-items-center rounded-full bg-ruby-600 text-[10px] text-white">{count}</span>}
          </button>
        </div>
      </div>

      {search && (
        <form onSubmit={submit} className="container-x pb-4 animate-fade-up">
          <div className="relative">
            <SearchIcon className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-soft" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search kurtis, co-ords, fabrics…" className="input pl-12" aria-label="Search products" />
          </div>
        </form>
      )}

      {menu && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMenu(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[84%] max-w-sm flex-col bg-blush-50 p-6 shadow-2xl animate-fade-up">
            <div className="mb-8 flex items-center justify-between">
              <span className="h-display text-3xl text-ruby-600">Bestie</span>
              <button onClick={() => setMenu(false)} aria-label="Close menu" className="p-2"><CloseIcon /></button>
            </div>
            <nav className="flex flex-col divide-y divide-blush-200 text-lg">
              {[...nav, { name: "Shop All", href: "/shop" }, ...categories.slice(5).map((c) => ({ name: c.name, href: `/category/${c.slug}` }))].map((n) => (
                <Link key={n.href} href={n.href} className="py-3.5 font-display text-xl">{n.name}</Link>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-3 pt-6 text-sm">
              <Link href="/account" className="btn-outline">My Account</Link>
              <Link href="/contact" className="text-center text-ink-soft">Contact us</Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
