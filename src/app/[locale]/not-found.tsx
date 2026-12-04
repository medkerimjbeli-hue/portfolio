"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isLocale, defaultLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  const seg = usePathname()?.split("/")[1];
  const locale = isLocale(seg) ? seg : defaultLocale;
  const d = getDictionary(locale).notFound;
  useEffect(() => {
    document.title = `${d.title} · Mohamed Kerim Jbeli`;
  }, [d.title]);
  return (
    <section className="relative grid min-h-[80vh] place-items-center overflow-hidden px-4 pt-24 text-center">
      <div aria-hidden className="grid-bg absolute inset-0" />
      <div className="relative">
        <p className="font-mono text-8xl font-semibold tracking-tighter text-gradient sm:text-9xl">404</p>
        <h1 className="mt-6 text-3xl font-semibold">{d.title}</h1>
        <p className="mt-3 text-muted">{d.body}</p>
        <ButtonLink href={`/${locale}`} className="mt-8">
          {d.back}
        </ButtonLink>
      </div>
    </section>
  );
}
