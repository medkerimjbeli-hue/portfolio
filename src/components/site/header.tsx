"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { switchLocalePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { ThemeToggle } from "./theme";
import { cn } from "@/lib/utils";

export function Header({ locale, nav }: { locale: Locale; nav: Dictionary["nav"] }) {
  const pathname = usePathname() || `/${locale}`;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const other: Locale = locale === "en" ? "fr" : "en";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const links = [
    { href: `/${locale}/about`, label: nav.about },
    { href: `/${locale}/projects`, label: nav.projects },
    { href: `/${locale}/experience`, label: nav.experience },
    { href: `/${locale}/achievements`, label: nav.achievements },
    { href: `/${locale}/contact`, label: nav.contact },
  ];
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4">
      <nav
        aria-label="Main"
        className={cn(
          "mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl px-3 pl-4 transition-all duration-300",
          scrolled || open ? "glass shadow-[0_10px_40px_-20px_rgb(0_0_0/0.4)]" : "border border-transparent",
        )}
      >
        <Link href={`/${locale}`} aria-label={`MKJ Mohamed Kerim Jbeli — ${nav.home}`} className="group flex items-center gap-2.5 font-semibold tracking-tight">
          <span
            aria-hidden
            className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent-2 font-mono text-xs text-white"
          >
            MKJ
          </span>
          <span className="hidden sm:inline">Mohamed Kerim Jbeli</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={cn(
                  "relative rounded-lg px-3 py-2 text-sm transition-colors",
                  isActive(l.href) ? "text-fg" : "text-muted hover:text-fg",
                )}
              >
                {l.label}
                {isActive(l.href) && (
                  <motion.span layoutId="nav-active" className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-accent to-accent-2" />
                )}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1">
          <Link
            href={switchLocalePath(pathname, other)}
            hrefLang={other}
            lang={other}
            aria-label={`${other.toUpperCase()} — ${nav.languageLabel}`}
            className="rounded-lg px-2.5 py-2 font-mono text-xs uppercase tracking-wider text-muted transition hover:bg-elevated hover:text-fg"
          >
            {other}
          </Link>
          <ThemeToggle label={nav.theme} />
          <button
            type="button"
            className="grid size-10 place-items-center rounded-full text-muted hover:bg-elevated hover:text-fg md:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? nav.close : nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass mx-auto mt-2 max-w-6xl rounded-2xl p-2 md:hidden"
          >
            <ul>
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={isActive(l.href) ? "page" : undefined}
                    className="block rounded-xl px-4 py-3 text-base text-fg hover:bg-elevated"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
