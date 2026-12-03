import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import type { SocialLink } from "@/lib/types";
import { safeUrl } from "@/lib/utils";
import { Container } from "@/components/ui/section";

export function Footer({ locale, dict, socials }: { locale: Locale; dict: Dictionary; socials: SocialLink[] }) {
  const year = new Date().getFullYear();
  const links = socials.filter((s) => safeUrl(s.url));
  return (
    <footer className="border-t border-line">
      <Container className="flex flex-col gap-8 py-12 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="font-semibold">Mohamed Kerim Jbeli</p>
          <p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-muted">{dict.hero.headline.join(" ")}</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
          {(["about", "projects", "experience", "achievements", "contact"] as const).map((k) => (
            <Link key={k} href={`/${locale}/${k}`} className="hover:text-fg">
              {dict.nav[k]}
            </Link>
          ))}
          {links.map((s) => (
            <a key={s.url} href={safeUrl(s.url)!} target="_blank" rel="noopener noreferrer me" className="hover:text-fg">
              {s.label}
            </a>
          ))}
        </nav>
      </Container>
      <Container className="flex flex-col gap-2 border-t border-line py-6 text-xs text-muted sm:flex-row sm:justify-between">
        <p>
          © {year} Mohamed Kerim Jbeli. {dict.footer.rights}
        </p>
        <p>{dict.footer.built}</p>
      </Container>
    </footer>
  );
}
