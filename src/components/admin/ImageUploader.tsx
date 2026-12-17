"use client";
import Image from "next/image";
import { useRef, useState } from "react";

export default function ImageUploader({ name, initial = [], multiple = true }: { name: string; initial?: string[]; multiple?: boolean }) {
  const [images, setImages] = useState<string[]>(initial);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [url, setUrl] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setErr("");
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const d = await r.json().catch(() => ({}));
    if (r.ok) setImages((p) => (multiple ? [...p, ...d.urls] : d.urls.slice(0, 1)));
    else setErr(d.error || "Upload failed");
    setBusy(false);
    if (input.current) input.current.value = "";
  };
  const move = (i: number, d: number) => setImages((p) => { const n = [...p]; const j = i + d; if (j < 0 || j >= n.length) return p; [n[i], n[j]] = [n[j], n[i]]; return n; });

  return (
    <div>
      <input type="hidden" name={name} value={multiple ? JSON.stringify(images) : images[0] ?? ""} />
      <div className="flex flex-wrap gap-3">
        {images.map((src, i) => (
          <div key={src + i} className="group relative h-32 w-24 overflow-hidden rounded-xl border border-blush-200 bg-blush-100">
            <Image src={src} alt="" fill sizes="96px" className="object-cover" />
            {i === 0 && multiple && <span className="absolute left-1 top-1 rounded bg-ink/80 px-1.5 text-[10px] text-white">Cover</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ink/70 px-1 py-0.5 text-xs text-white opacity-0 transition group-hover:opacity-100">
              {multiple && <button type="button" onClick={() => move(i, -1)} aria-label="Move left">◀</button>}
              <button type="button" onClick={() => setImages((p) => p.filter((_, k) => k !== i))} aria-label="Remove">✕</button>
              {multiple && <button type="button" onClick={() => move(i, 1)} aria-label="Move right">▶</button>}
            </div>
          </div>
        ))}
        <button type="button" onClick={() => input.current?.click()} disabled={busy} className="grid h-32 w-24 place-items-center rounded-xl border-2 border-dashed border-blush-300 text-xs text-ink-soft hover:border-terra-500">
          {busy ? "Uploading…" : "+ Upload"}
        </button>
      </div>
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={multiple} className="hidden" onChange={(e) => upload(e.target.files)} />
      <div className="mt-3 flex gap-2">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste a Supabase image URL" className="input !py-2 text-sm" />
        <button type="button" className="btn-outline !py-2" onClick={() => { if (/^\/[^/]|^https:\/\/[a-z0-9-]+\.supabase\.co\//i.test(url)) { setImages((p) => (multiple ? [...p, url] : [url])); setUrl(""); } }}>Add</button>
      </div>
      {err && <p className="mt-2 text-sm text-ruby-600">{err}</p>}
    </div>
  );
}
