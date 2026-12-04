import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/reveal";

export interface TimelineItem {
  id: string;
  period: string;
  title: string;
  subtitle: string;
  tag?: string;
  body?: ReactNode;
}

/** Vertical timeline with an animated gradient spine. */
export function Timeline({ items, headingLevel = 3 }: { items: TimelineItem[]; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <ol className="reveal relative ml-3 border-l border-line sm:ml-0 sm:border-none">
      <span
        aria-hidden
        className="timeline-spine absolute top-0 bottom-0 left-[-1px] hidden w-px bg-gradient-to-b from-accent via-accent-2 to-transparent sm:left-[180px] sm:block"
      />
      {items.map((item, i) => (
        <Reveal as="li" key={item.id} delay={Math.min(i * 0.06, 0.3)} className="relative grid gap-2 pb-12 pl-8 sm:grid-cols-[180px_1fr] sm:gap-10 sm:pl-0">
          <span
            aria-hidden
            className="absolute top-1.5 left-[-5px] size-[9px] rounded-full bg-accent-strong ring-4 ring-bg sm:left-[176px]"
          />
          <p className="font-mono text-xs tracking-wider text-muted uppercase sm:pt-1 sm:pr-8 sm:text-right">{item.period}</p>
          <div className="sm:pl-10">
            {item.tag && <p className="eyebrow mb-2">{item.tag}</p>}
            <Heading className="text-xl font-semibold tracking-tight">{item.title}</Heading>
            <p className="text-muted">{item.subtitle}</p>
            {item.body && <div className="mt-4 text-muted">{item.body}</div>}
          </div>
        </Reveal>
      ))}
    </ol>
  );
}
