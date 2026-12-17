import Providers from "@/components/site/Providers";
import AnnouncementBar from "@/components/site/AnnouncementBar";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import CartDrawer from "@/components/site/CartDrawer";
import WhatsAppFloat from "@/components/site/WhatsAppFloat";
import Analytics from "@/components/site/Analytics";
import { getCategories } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [categories, settings] = await Promise.all([getCategories().catch(() => []), getSettings()]);
  const cats = categories.map((c) => ({ name: c.name, slug: c.slug }));
  return (
    <Providers>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">Skip to content</a>
      <AnnouncementBar text={settings.announcement} />
      <Header categories={cats} />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <Footer categories={cats} />
      <CartDrawer />
      <WhatsAppFloat />
      <Analytics />
    </Providers>
  );
}
