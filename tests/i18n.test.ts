import { describe, expect, it } from "vitest";
import { isLocale, negotiateLocale, pickLocalized, switchLocalePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

describe("locale helpers", () => {
  it("recognises supported locales only", () => {
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("negotiates from Accept-Language with q-values", () => {
    expect(negotiateLocale("fr-FR,fr;q=0.9,en;q=0.8")).toBe("fr");
    expect(negotiateLocale("de-DE,en;q=0.5,fr;q=0.7")).toBe("fr");
    expect(negotiateLocale("de-DE")).toBe("en");
    expect(negotiateLocale(null)).toBe("en");
  });

  it("switches locale while preserving the current page", () => {
    expect(switchLocalePath("/en/projects/we-are-ben-arous", "fr")).toBe("/fr/projects/we-are-ben-arous");
    expect(switchLocalePath("/fr", "en")).toBe("/en");
    expect(switchLocalePath("/about", "fr")).toBe("/fr/about");
  });

  it("picks localized values with fallback", () => {
    expect(pickLocalized({ en: "Hello", fr: "Bonjour" }, "fr")).toBe("Bonjour");
    expect(pickLocalized({ en: "Hello", fr: "" }, "fr")).toBe("Hello");
    expect(pickLocalized(null, "en")).toBe("");
  });
});

describe("dictionaries", () => {
  function keys(obj: unknown, prefix = ""): string[] {
    if (obj === null || typeof obj !== "object" || Array.isArray(obj)) return [prefix];
    return Object.entries(obj).flatMap(([k, v]) => keys(v, prefix ? `${prefix}.${k}` : k));
  }

  it("English and French have identical key structure", () => {
    expect(keys(getDictionary("fr")).sort()).toEqual(keys(getDictionary("en")).sort());
  });

  it("has no empty translations", () => {
    for (const loc of ["en", "fr"] as const) {
      const walk = (v: unknown): void => {
        if (typeof v === "string") expect(v.trim().length, `${loc}: empty string`).toBeGreaterThan(0);
        else if (v && typeof v === "object") Object.values(v).forEach(walk);
      };
      walk(getDictionary(loc));
    }
  });

  it("French UI is actually translated (spot check)", () => {
    const fr = getDictionary("fr");
    const en = getDictionary("en");
    expect(fr.nav.projects).not.toBe(en.nav.projects);
    expect(fr.contact.send).not.toBe(en.contact.send);
    expect(fr.contact.errors.email).not.toBe(en.contact.errors.email);
  });
});
