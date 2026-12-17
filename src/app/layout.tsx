import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { BRAND } from "@/lib/constants";

const cormorant = localFont({
  src: [
    { path: "../fonts/cormorant-garamond-latin-wght-normal.woff2", style: "normal", weight: "300 700" },
    { path: "../fonts/cormorant-garamond-latin-wght-italic.woff2", style: "italic", weight: "300 700" },
  ],
  variable: "--font-cormorant",
  display: "swap",
});
const jost = localFont({ src: "../fonts/jost-latin-wght-normal.woff2", weight: "100 900", variable: "--font-jost", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: { default: `${BRAND.name} — Women's Clothing Boutique in Coimbatore`, template: `%s | ${BRAND.name}` },
  description: "Shop kurtis, kurti sets, co-ords, gowns and everyday women's wear from Bestie, Coimbatore. Cash on delivery and shipping all over India.",
  keywords: ["Bestie Coimbatore", "women clothing Coimbatore", "kurtis online", "kurti sets", "co-ord sets", "boutique Coimbatore"],
  openGraph: { type: "website", siteName: BRAND.name, locale: "en_IN", images: ["/brand/logo.png"] },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#a50f16", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
