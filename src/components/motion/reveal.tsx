import type { CSSProperties, ReactNode } from "react";

/**
 * Scroll-triggered reveal. Server-rendered and visible by default: elements are only
 * hidden once the inline boot script has added `.js` to <html>, and the
 * <RevealObserver/> reveals them as they enter the viewport. Without JS, or with
 * reduced motion, content is simply shown.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  as: Comp = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li" | "article" | "section";
}) {
  return (
    <Comp className={className ? `reveal ${className}` : "reveal"} style={{ "--reveal-delay": `${delay}s` } as CSSProperties}>
      {children}
    </Comp>
  );
}
