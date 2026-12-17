import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import Providers from "@/components/site/Providers";
import LoginForm from "@/components/site/LoginForm";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default function AdminLogin() {
  return (
    <Providers>
      <div className="texture grid min-h-screen place-items-center px-4">
        <div className="card w-full max-w-sm p-8 shadow-xl shadow-terra-700/5">
          <div className="mb-6 flex flex-col items-center">
            <Image src="/brand/logo.png" alt="" width={56} height={52} />
            <h1 className="h-display mt-3 text-3xl text-ruby-600">Bestie Admin</h1>
          </div>
          <Suspense><LoginForm admin /></Suspense>
        </div>
      </div>
    </Providers>
  );
}
