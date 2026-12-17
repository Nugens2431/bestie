"use client";
import { useWishlist } from "@/context/WishlistContext";
import { HeartIcon } from "@/components/ui/Icons";

export default function WishlistButton({ id, className = "" }: { id: string; className?: string }) {
  const { has, toggle } = useWishlist();
  const on = has(id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(id);
      }}
      aria-pressed={on}
      aria-label={on ? "Remove from wishlist" : "Add to wishlist"}
      className={`grid place-items-center rounded-full transition ${on ? "text-ruby-600" : "text-ink/70 hover:text-ruby-600"} ${className}`}
    >
      <HeartIcon className={`size-5 ${on ? "fill-current" : ""}`} />
    </button>
  );
}
