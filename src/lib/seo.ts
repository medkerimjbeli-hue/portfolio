import type { Metadata } from "next";
import { locales, type Locale } from "@/i18n/config";
import { siteUrl } from "@/lib/env";

/** Builds localized metadata with canonical + hreflang alternates for a locale-relative path. */
export function buildMetadata({
  locale,
  path,
  title,
  description,
  image,
}: {
  locale: Locale;
  path: string; // e.g. "" or "/projects/foo"
  title: string;
  description: string;
  image?: string | null;
}): Metadata {
  const url = `${siteUrl}/${locale}${path}`;
  const languages: Record<string, string> = Object.fromEntries(locales.map((l) => [l, `${siteUrl}/${l}${path}`]));
  languages["x-default"] = `${siteUrl}/en${path}`;
  // Fall back to the generated per-locale social card so every page shares an image.
  const ogImage = image || `${siteUrl}/${locale}/opengraph-image`;
  const images = [{ url: ogImage, width: image ? undefined : 1200, height: image ? undefined : 630 }];
  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      url,
      title,
      description,
      siteName: "Mohamed Kerim Jbeli",
      locale: locale === "fr" ? "fr_FR" : "en_US",
      alternateLocale: locale === "fr" ? ["en_US"] : ["fr_FR"],
      images,
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage] },
  };
}

/** Serialize JSON-LD safely for a <script> tag (prevents </script> breakouts). */
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
