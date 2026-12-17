import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/site/LoginForm";

export const metadata: Metadata = { title: "Log in", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="container-x flex justify-center py-16">
      <div className="card w-full max-w-md p-8">
        <h1 className="h-display text-center text-4xl">Welcome back</h1>
        <p className="mb-8 mt-1 text-center text-sm text-ink-soft">Log in to track orders and save addresses.</p>
        <Suspense><LoginForm /></Suspense>
      </div>
    </div>
  );
}
