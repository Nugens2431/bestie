"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

type WishCtx = { ids: string[]; has: (id: string) => boolean; toggle: (id: string) => void; ready: boolean };
const Ctx = createContext<WishCtx | null>(null);
const KEY = "bestie_wishlist_v1";

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      setIds(JSON.parse(localStorage.getItem(KEY) || "[]"));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch {}
  }, [ids, ready]);
  const toggle = useCallback((id: string) => setIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [id, ...p].slice(0, 100))), []);
  const value = useMemo(() => ({ ids, ready, toggle, has: (id: string) => ids.includes(id) }), [ids, ready, toggle]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWishlist() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useWishlist outside WishlistProvider");
  return c;
}
