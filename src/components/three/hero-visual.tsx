"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const HeroScene = dynamic(() => import("./hero-scene"), { ssr: false, loading: () => null });

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Static fallback: a layered CSS orb, always rendered beneath the canvas. */
function StaticOrb() {
  return (
    <div aria-hidden className="absolute inset-0 grid place-items-center">
      <div className="relative size-[58%] rounded-full bg-[radial-gradient(circle_at_35%_30%,var(--accent-2),var(--accent)_55%,transparent_72%)] opacity-70 blur-[2px]" />
      <div className="absolute size-[78%] rounded-full border border-accent-2/25" />
      <div className="absolute size-[96%] rounded-full border border-dashed border-accent/20" />
    </div>
  );
}

/**
 * Lazy-loads the WebGL scene only when: WebGL is available, the user has not asked for
 * reduced motion, and the device is not low on memory. Rendering pauses off-screen.
 */
export function HeroVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(true);
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
    const mem = nav.deviceMemory;
    // Phones/tablets keep the static fallback: parsing Three.js on a mobile CPU costs
    // more main-thread time than the effect is worth there.
    const smallOrTouch = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    if (!reduce && !smallOrTouch && !nav.connection?.saveData && supportsWebGL() && !(mem && mem < 3)) {
      const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
      idle(() => setEnabled(true));
    }
    const root = document.documentElement;
    setDark(root.classList.contains("dark"));
    const mo = new MutationObserver(() => setDark(root.classList.contains("dark")));
    mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => mo.disconnect();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(!!e?.isIntersecting && !document.hidden), { threshold: 0.05 });
    io.observe(el);
    const onVis = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div ref={ref} className="relative aspect-square w-full">
      <div className={enabled ? "opacity-30 transition-opacity duration-1000" : ""}>
        <StaticOrb />
      </div>
      {enabled && (
        <div className="absolute inset-0 animate-[fadein_1.2s_ease-out]">
          <HeroScene active={visible} dark={dark} />
        </div>
      )}
    </div>
  );
}
