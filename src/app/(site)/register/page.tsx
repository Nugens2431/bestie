import type { Metadata } from "next";
import { Suspense } from "react";
import RegisterForm from "@/components/site/RegisterForm";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

export default function RegisterPage() {
  return (
    <div className="container-x flex justify-center py-16">
      <div className="card w-full max-w-md p-8">
        <h1 className="h-display text-center text-4xl">Join Bestie</h1>
        <p className="mb-8 mt-1 text-center text-sm text-ink-soft">Faster checkout, order tracking and saved addresses.</p>
        <Suspense><RegisterForm /></Suspense>
      </div>
    </div>
  );
}
