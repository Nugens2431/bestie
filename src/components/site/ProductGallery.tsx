"use client";
import Image from "next/image";
import { useState } from "react";

export default function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [i, setI] = useState(0);
  const list = images.length ? images : ["/placeholder/p1.svg"];
  return (
    <div className="flex flex-col-reverse gap-3 lg:flex-row">
      {list.length > 1 && (
        <div className="flex gap-2 overflow-x-auto lg:w-20 lg:flex-col [scrollbar-width:none]">
          {list.map((src, idx) => (
            <button key={src + idx} onClick={() => setI(idx)} aria-label={`View image ${idx + 1}`} className={`relative aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-lg border-2 lg:w-full ${idx === i ? "border-terra-500" : "border-transparent opacity-70 hover:opacity-100"}`}>
              <Image src={src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div
        className="relative aspect-[3/4] flex-1 overflow-hidden rounded-2xl bg-blush-100"
        onTouchStart={(e) => ((e.currentTarget as HTMLElement).dataset.x = String(e.touches[0].clientX))}
        onTouchEnd={(e) => {
          const start = Number((e.currentTarget as HTMLElement).dataset.x);
          const dx = e.changedTouches[0].clientX - start;
          if (Math.abs(dx) > 40) setI((v) => (v + (dx < 0 ? 1 : -1) + list.length) % list.length);
        }}
      >
        <Image src={list[i]} alt={name} fill priority sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" />
        {list.length > 1 && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5 lg:hidden">
            {list.map((_, idx) => <span key={idx} className={`h-1.5 rounded-full transition-all ${idx === i ? "w-5 bg-white" : "w-1.5 bg-white/60"}`} />)}
          </div>
        )}
      </div>
    </div>
  );
}
