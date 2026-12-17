export default function AnnouncementBar({ text }: { text: string }) {
  const items = text.split("·").map((s) => s.trim()).filter(Boolean);
  const row = [...items, ...items, ...items];
  return (
    <div className="overflow-hidden bg-ruby-700 text-blush-50" role="region" aria-label="Offers">
      <div className="flex w-max animate-marquee gap-10 py-2 text-[12px] tracking-wider whitespace-nowrap">
        {[...row, ...row].map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            {t}
            <span className="text-gold-400" aria-hidden>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
