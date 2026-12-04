import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function Section({
  id,
  eyebrow,
  title,
  lead,
  action,
  className,
  children,
}: {
  id?: string;
  eyebrow?: string;
  title?: string;
  lead?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section id={id} aria-labelledby={title ? headingId : undefined} className={cn("py-20 sm:py-28", className)}>
      <Container>
        {(eyebrow || title) && (
          <Reveal className="mb-10 flex flex-col gap-4 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
              {title && (
                <h2 id={headingId} className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  {title}
                </h2>
              )}
              {lead && <p className="mt-4 text-lg text-muted">{lead}</p>}
            </div>
            {action}
          </Reveal>
        )}
        {children}
      </Container>
    </section>
  );
}

export function PageHeader({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <header className="relative overflow-hidden pt-36 pb-12 sm:pt-44">
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
      <Container className="relative">
        {/* Above the fold: no scroll reveal, so the heading paints immediately (LCP). */}
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">{title}</h1>
        {lead && <p className="mt-5 max-w-2xl text-lg text-muted">{lead}</p>}
      </Container>
    </header>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="panel border-dashed p-10 text-center text-muted">{children}</p>;
}
