import "server-only";
import { prisma } from "./prisma";

export const SETTING_DEFAULTS = {
  announcement: "Bestie Offer: 10% off on 2 pieces · 15% off on 3+ · Free shipping above ₹2,499 · Shipping all over India",
  heroTitle: "Dressed for every moment",
  heroSubtitle: "Kurtis, co-ord sets, ethnic & western wear — handpicked in Coimbatore, delivered across India.",
  instagramNote: "Follow @bestie_cbe for new drops every week",
} as const;
export type SettingKey = keyof typeof SETTING_DEFAULTS;

export async function getSettings(): Promise<Record<SettingKey, string>> {
  try {
    const rows = await prisma.setting.findMany();
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return { ...SETTING_DEFAULTS, ...map } as Record<SettingKey, string>;
  } catch {
    return { ...SETTING_DEFAULTS };
  }
}
