import { cache } from "react";
import { prisma } from "./db";
import { SETTING_DEFAULTS } from "./siteConfig";

export type Settings = Record<string, string>;

/** All site settings (defaults overlaid with whatever the admin has saved). One DB read per request. */
export const getSettings = cache(async (): Promise<Settings> => {
  let rows: { key: string; value: string }[] = [];
  try {
    rows = await prisma.siteSetting.findMany();
  } catch {
    // Database not ready yet (first run) - fall back to defaults.
  }
  const merged: Settings = { ...SETTING_DEFAULTS };
  for (const r of rows) if (r.value !== "" || r.key in merged) merged[r.key] = r.value;
  return merged;
});

export const siteUrl = () => (process.env.SITE_URL || "https://aividyalayam.com").replace(/\/$/, "");

/** "#4F46E5" -> "79 70 229" (for Tailwind's rgb(var(--x) / alpha)). */
export function hexToRgbTriplet(hex: string, fallback: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  const h = m ? m[1] : fallback.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).join(" ");
}

export function themeCss(s: Settings): string {
  const v = (k: string) => hexToRgbTriplet(s[k], SETTING_DEFAULTS[k]);
  return `:root{--c-primary:${v("theme.primary")};--c-accent:${v("theme.accent")};--c-surface:${v("theme.surface")};--c-ink:${v("theme.ink")};}`;
}

export const digits = (s: string) => s.replace(/\D/g, "");
export const waLink = (s: Settings, text: string) =>
  `https://wa.me/${digits(s["contact.whatsapp"] || s["contact.phone"])}?text=${encodeURIComponent(text)}`;
