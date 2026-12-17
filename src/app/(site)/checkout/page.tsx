import type { Metadata } from "next";
import CheckoutForm from "@/components/site/CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="container-x py-10">
      <h1 className="h-display text-4xl">Checkout</h1>
      <CheckoutForm />
    </div>
  );
}
