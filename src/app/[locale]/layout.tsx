import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "../globals.css";
import { isLocale, locales, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProfile, getSetting } from "@/lib/data/public";
import { buildMetadata, jsonLd } from "@/lib/seo";
import { siteUrl } from "@/lib/env";
import { safeUrl } from "@/lib/utils";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { CursorGlow } from "@/components/site/cursor-glow";
import { RevealObserver } from "@/components/motion/reveal-observer";
import { themeInitScript } from "@/components/site/theme";

export const revalidate = 300;
export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#090B18" },
    { media: "(prefers-color-scheme: light)", color: "#F7F8FC" },
  ],
};

type SeoSetting = { title?: Record<Locale, string>; description?: Record<Locale, string> };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);
  const seo = (await getSetting("seo")) as SeoSetting | null;
  const title = seo?.title?.[locale] || dict.meta.title;
  const description = seo?.description?.[locale] || dict.meta.description;
  return {
    ...buildMetadata({ locale, path: "", title, description }),
    metadataBase: new URL(siteUrl),
    // Must come after the spread so the template is not overwritten by the plain title.
    title: { default: title, template: "%s · Mohamed Kerim Jbeli" },
  };
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const profile = await getProfile();
  const socials = profile?.social_links ?? [];
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Mohamed Kerim Jbeli",
    url: `${siteUrl}/${locale}`,
    jobTitle: dict.hero.headline.join(" "),
    sameAs: socials.map((s) => safeUrl(s.url)).filter(Boolean),
  };

  return (
    <html lang={locale} suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(person) }} />
      </head>
      <body className="min-h-screen overflow-x-hidden">
        <a href="#main" className="skip-link">
          {dict.nav.skip}
        </a>
        <CursorGlow />
        <RevealObserver />
        <Header locale={locale} nav={dict.nav} />
        <main id="main" className="relative z-10">
          {children}
        </main>
        <Footer locale={locale} dict={dict} socials={socials} />
      </body>
    </html>
  );
}
