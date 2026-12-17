import { getSettings } from "@/lib/settings";
import SettingsForm from "@/components/admin/SettingsForm";
import { PageHead } from "@/components/admin/ui";

export const metadata = { title: "Settings" };

export default async function Settings() {
  const values = await getSettings();
  return (
    <>
      <PageHead title="Store settings" />
      <SettingsForm values={values} />
      <p className="mt-6 max-w-2xl text-xs text-ink-soft">Shipping charges and the Bestie Offer tiers live in <code>src/lib/constants.ts</code> so the cart, checkout and server always agree.</p>
    </>
  );
}
