export const locales = ["en", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/** Pick the best supported locale from an Accept-Language header. */
export function negotiateLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return defaultLocale;
  const ranked = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag = "", q] = part.trim().split(";q=");
      return { lang: tag.toLowerCase().split("-")[0] ?? "", q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { lang } of ranked) if (isLocale(lang)) return lang;
  return defaultLocale;
}

/** Replace the locale segment of a pathname, preserving the rest of the path. */
export function switchLocalePath(pathname: string, target: Locale): string {
  const segments = pathname.split("/");
  if (isLocale(segments[1])) segments[1] = target;
  else segments.splice(1, 0, target);
  const result = segments.join("/");
  return result.endsWith("/") && result.length > 1 ? result.slice(0, -1) : result;
}

export type Localized<T = string> = Record<Locale, T>;

/** Read a localized jsonb value with fallback to the other locale. */
export function pickLocalized<T = string>(value: unknown, locale: Locale): T | "" {
  if (!value || typeof value !== "object") return "";
  const v = value as Partial<Record<Locale, T>>;
  const primary = v[locale];
  if (primary && (typeof primary !== "string" || primary.trim())) return primary;
  const other = v[locale === "en" ? "fr" : "en"];
  return other ?? "";
}
