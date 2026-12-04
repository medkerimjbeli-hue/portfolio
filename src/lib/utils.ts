import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Locale } from "@/i18n/config";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMonth(date: string | null | undefined, locale: Locale): string {
  if (!date) return "";
  const d = new Date(`${date.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { month: "short", year: "numeric", timeZone: "UTC" }).format(d);
}

/** Only allow http(s) links to be rendered as hrefs (blocks javascript: etc.). */
export function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function isPlaceholder(text: string | null | undefined) {
  return !text || /^\s*\[(PLACEHOLDER|À COMPLÉTER)\]/i.test(text);
}

export function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * French forms of the place and institution names stored as plain text (locations, issuers,
 * institutions). Organization names are otherwise kept as-is in both languages.
 */
const FR_NAMES: [RegExp, string][] = [
  [/\bMinistry of Youth and Sports\b/g, "Ministère de la Jeunesse et des Sports"],
  [/\bNational Youth Observatory\b/g, "Observatoire National de la Jeunesse"],
  [/\bMinistry of Education\b/g, "Ministère de l'Éducation"],
  [/\bHigh school\b/g, "Lycée"],
  [/\bTunisia\b/g, "Tunisie"],
];

export function localizeName(value: string | null | undefined, locale: Locale): string {
  if (!value) return "";
  return locale === "fr" ? FR_NAMES.reduce((s, [re, fr]) => s.replace(re, fr), value) : value;
}
