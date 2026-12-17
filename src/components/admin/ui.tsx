export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="h-display text-3xl sm:text-4xl">{title}</h1>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

const statusColor: Record<string, string> = {
  PENDING: "bg-zinc-100 text-zinc-700", CONFIRMED: "bg-amber-100 text-amber-800", PACKED: "bg-sky-100 text-sky-800",
  SHIPPED: "bg-indigo-100 text-indigo-800", DELIVERED: "bg-emerald-100 text-emerald-800", CANCELLED: "bg-rose-100 text-rose-800",
  PAID: "bg-emerald-100 text-emerald-800", FAILED: "bg-rose-100 text-rose-800", REFUNDED: "bg-zinc-100 text-zinc-700",
};
export function Badge({ v }: { v: string }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusColor[v] ?? "bg-zinc-100"}`}>{v}</span>;
}

export function Table({ head, children }: { head: string[]; children: React.ReactNode }) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-blush-200 bg-blush-50 text-xs uppercase tracking-wider text-ink-soft">
          <tr>{head.map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-blush-100">{children}</tbody>
      </table>
    </div>
  );
}

export function Stat({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs uppercase tracking-wider text-ink-soft">{label}</p>
      <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
      {sub && <p className="mt-1 text-xs text-ink-soft">{sub}</p>}
    </div>
  );
}

export function SearchBar({ placeholder, defaultValue, extra }: { placeholder: string; defaultValue?: string; extra?: React.ReactNode }) {
  return (
    <form className="mb-4 flex flex-wrap gap-2">
      <input name="q" defaultValue={defaultValue} placeholder={placeholder} className="input max-w-sm !py-2.5" />
      {extra}
      <button className="btn-outline !py-2.5">Search</button>
    </form>
  );
}
