"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export const THEME_KEY = "mkj-theme";

/**
 * Inline, render-blocking script: applies the theme before first paint (no flash).
 *
 * It also removes the promotional comment Netlify injects at the top of <head> on production
 * deploys (plus the whitespace around it). React hydrates the whole document, so that extra
 * node otherwise triggers hydration error #418 and a full client re-render.
 */
export const themeInitScript = `(function(){try{var h=document.head;for(var i=h.childNodes.length-1;i>=0;i--){var n=h.childNodes[i];if((n.nodeType===8&&/hosted on Netlify/.test(n.nodeValue||""))||(n.nodeType===3&&!/\\S/.test(n.nodeValue||"")))h.removeChild(n);}}catch(e){}document.documentElement.classList.add("js");try{var t=localStorage.getItem("${THEME_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){document.documentElement.classList.add("dark");}})();`;

export function ThemeToggle({ label }: { label: string }) {
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

  function toggle() {
    const root = document.documentElement;
    const next = !root.classList.contains("dark");
    root.classList.add("theme-transition");
    root.classList.toggle("dark", next);
    try {
      localStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {}
    setDark(next);
    window.setTimeout(() => root.classList.remove("theme-transition"), 400);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      aria-pressed={dark ?? undefined}
      className="grid size-10 place-items-center rounded-full text-muted transition hover:bg-elevated hover:text-fg"
    >
      <Sun className="hidden size-[18px] dark:block" aria-hidden />
      <Moon className="size-[18px] dark:hidden" aria-hidden />
    </button>
  );
}
