"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { defaultLocale, isLocale } from "@/i18n/config";
import { Button, ButtonLink } from "@/components/ui/button";

const copy = {
  en: { title: "Something went wrong", body: "This page couldn't be loaded. Please try again.", retry: "Try again", home: "Back home" },
  fr: { title: "Une erreur est survenue", body: "Cette page n'a pas pu être chargée. Veuillez réessayer.", retry: "Réessayer", home: "Retour à l'accueil" },
};

/** Localized error boundary for public pages. Never shows internal error details. */
export default function PublicError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const seg = usePathname()?.split("/")[1];
  const locale = isLocale(seg) ? seg : defaultLocale;
  const t = copy[locale];
  useEffect(() => {
    console.error(error.digest ?? "client error");
  }, [error]);
  return (
    <section role="alert" className="mx-auto grid min-h-[70vh] max-w-xl place-items-center px-4 pt-24 text-center">
      <div>
        <h1 className="text-3xl font-semibold">{t.title}</h1>
        <p className="mt-3 text-muted">{t.body}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Button onClick={reset}>
            <RotateCcw className="size-4" aria-hidden /> {t.retry}
          </Button>
          <ButtonLink href={`/${locale}`} variant="secondary">
            {t.home}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
