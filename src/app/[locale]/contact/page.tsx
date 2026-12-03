import type { Metadata } from "next";
import { Mail, ExternalLink } from "lucide-react";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getProfile, getSetting } from "@/lib/data/public";
import { buildMetadata } from "@/lib/seo";
import { safeUrl } from "@/lib/utils";
import { Container, PageHeader } from "@/components/ui/section";
import { ContactForm } from "@/components/site/contact-form";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDictionary(locale);
  return buildMetadata({ locale, path: "/contact", title: d.contact.title, description: d.contact.lead });
}

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const locale = (await params).locale as Locale;
  const dict = getDictionary(locale);
  const [profile, contact] = await Promise.all([getProfile(), getSetting("contact") as Promise<{ email?: string } | null>]);
  const email = contact?.email || profile?.email || null;
  const socials = (profile?.social_links ?? []).filter((s) => safeUrl(s.url));

  return (
    <>
      <PageHeader eyebrow={dict.nav.contact} title={dict.contact.title} lead={dict.contact.lead} />
      <Container className="grid gap-10 pb-24 lg:grid-cols-[1fr_340px]">
        <ContactForm locale={locale} dict={dict.contact} />
        <aside className="space-y-4">
          <h2 className="eyebrow">{dict.contact.direct}</h2>
          {email && (
            <a href={`mailto:${email}`} className="panel card-hover flex items-center gap-3 p-5">
              <Mail className="size-5 text-accent" aria-hidden />
              <span className="break-all">{email}</span>
            </a>
          )}
          {socials.map((s) => (
            <a key={s.url} href={safeUrl(s.url)!} target="_blank" rel="noopener noreferrer me" className="panel card-hover flex items-center justify-between p-5">
              {s.label} <ExternalLink className="size-4 text-muted" aria-hidden />
            </a>
          ))}
          {!email && socials.length === 0 && <p className="text-sm text-muted italic">{dict.common.placeholder}</p>}
        </aside>
      </Container>
    </>
  );
}
