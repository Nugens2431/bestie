"use client";
import { MinusIcon, PlusIcon } from "@/components/ui/Icons";

export default function QtyStepper({ value, max, onChange, size = "md" }: { value: number; max: number; onChange: (v: number) => void; size?: "sm" | "md" }) {
  const s = size === "sm" ? "h-8 w-8" : "h-11 w-11";
  return (
    <div className="inline-flex items-center rounded-full border border-blush-300 bg-white" role="group" aria-label="Quantity">
      <button type="button" className={`${s} grid place-items-center rounded-full hover:bg-blush-100 disabled:opacity-40`} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Decrease quantity">
        <MinusIcon className="size-4" />
      </button>
      <span className={`min-w-8 text-center ${size === "sm" ? "text-sm" : ""}`} aria-live="polite">{value}</span>
      <button type="button" className={`${s} grid place-items-center rounded-full hover:bg-blush-100 disabled:opacity-40`} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Increase quantity">
        <PlusIcon className="size-4" />
      </button>
    </div>
  );
}
