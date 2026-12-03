"use client";

import Image from "next/image";
import { ArrowRight, ArrowDown, User } from "lucide-react";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { HeroVisual } from "@/components/three/hero-visual";

export function Hero({
  locale,
  dict,
  intro,
  portraitUrl,
  location,
}: {
  locale: Locale;
  dict: Dictionary;
  intro: string;
  portraitUrl: string | null;
  location: string | null;
}) {
  const words = dict.hero.headline;
  // CSS-only entrance: runs before hydration, so content is never hidden waiting for JS.
  const anim = (i: number) => ({ className: "hero-in", style: { animationDelay: `${0.1 + i * 0.12}s` } });

  return (
    <section aria-labelledby="hero-title" className="relative flex min-h-[100svh] items-center overflow-hidden pt-28 pb-16">
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 right-[-10%] size-[620px] rounded-full bg-accent/20 blur-[140px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[-20%] left-[-10%] size-[520px] rounded-full bg-accent-2/15 blur-[140px]"
      />

      <Container className="relative grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="hero-in eyebrow mb-6" style={anim(0).style}>
            {dict.hero.eyebrow}
          </p>
          <h1 id="hero-title" className="text-[clamp(3rem,9vw,6.5rem)] leading-[0.95] font-semibold tracking-[-0.04em]">
            <span className="sr-only">Mohamed Kerim Jbeli — </span>
            {words.map((w, i) => (
              <span key={w} className={`hero-in block ${i === 1 ? "text-gradient" : ""}`} style={anim(i + 1).style}>
                {w}
              </span>
            ))}
          </h1>
          <p className="hero-in mt-8 max-w-xl text-lg text-muted sm:text-xl" style={anim(4).style}>
            {intro}
          </p>
          <div className="hero-in mt-10 flex flex-wrap gap-3" style={anim(5).style}>
            <ButtonLink href={`/${locale}/projects`} size="lg">
              {dict.hero.explore} <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            <ButtonLink href={`/${locale}/contact`} size="lg" variant="secondary">
              {dict.hero.contact}
            </ButtonLink>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[520px]">
          <HeroVisual />
          <figure
            style={anim(6).style}
            className="hero-in glass absolute bottom-2 left-2 flex items-center gap-3 rounded-2xl p-2 pr-4 sm:bottom-6 sm:left-0"
          >
            <div className="relative size-14 overflow-hidden rounded-xl bg-elevated">
              {portraitUrl ? (
                <Image src={portraitUrl} alt={dict.hero.portrait} fill sizes="56px" className="object-cover" priority />
              ) : (
                <User className="absolute inset-0 m-auto size-6 text-muted" aria-hidden />
              )}
            </div>
            <figcaption>
              <span className="block text-sm font-semibold">Mohamed Kerim Jbeli</span>
              <span className="block font-mono text-[11px] tracking-wider text-muted uppercase">
                {portraitUrl ? (location ?? "") : dict.hero.portraitPlaceholder}
              </span>
            </figcaption>
          </figure>
        </div>
      </Container>

      <a
        href="#featured"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] tracking-[0.25em] text-muted uppercase hover:text-fg sm:flex"
      >
        {dict.hero.scroll}
        <ArrowDown className="size-4 motion-safe:animate-bounce" aria-hidden />
      </a>
    </section>
  );
}
