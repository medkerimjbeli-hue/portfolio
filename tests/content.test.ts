import { describe, expect, it } from "vitest";
import * as c from "@/content/portfolio";
import { getDictionary } from "@/i18n/dictionaries";

const all = JSON.stringify(c);

describe("bundled portfolio content", () => {
  it("never features the excluded Tool4Scouts project", () => {
    expect(all.toLowerCase()).not.toContain("tool4scouts");
  });

  it("contains no placeholder markers", () => {
    expect(all).not.toMatch(/PLACEHOLDER|À COMPLÉTER|lorem ipsum|TODO/i);
  });

  it("has English and French text for every localized field", () => {
    const check = (v: unknown, path: string) => {
      if (v && typeof v === "object" && "en" in v && "fr" in v) {
        const { en, fr } = v as { en: unknown; fr: unknown };
        expect(Array.isArray(en), path).toBe(Array.isArray(fr));
        if (Array.isArray(en)) expect((fr as unknown[]).length, path).toBe(en.length);
        else if (en) expect(fr, path).toBeTruthy();
      }
    };
    const walk = (v: unknown, path: string) => {
      check(v, path);
      if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`);
    };
    walk(c, "content");
  });

  it("has an English and French translation for every project", () => {
    for (const p of c.projects) {
      expect(p.project_translations.map((t) => t.locale).sort()).toEqual(["en", "fr"]);
      for (const t of p.project_translations) expect(t.title && t.summary && t.description).toBeTruthy();
    }
  });

  it("uses only https links", () => {
    const urls = all.match(/https?:\/\/[^"\s)]+/g) ?? [];
    expect(urls.length).toBeGreaterThan(5);
    for (const u of urls) expect(u.startsWith("https://"), u).toBe(true);
  });

  it("has unique ids and slugs", () => {
    const ids = [...c.experiences, ...c.achievements, ...c.education, ...c.certifications, ...c.skills].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    const slugs = c.projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("labels every project and skill category in both languages", () => {
    for (const locale of ["en", "fr"] as const) {
      const d = getDictionary(locale);
      for (const p of c.projects) expect(d.projects.categories[p.category], p.category).toBeTruthy();
      for (const s of c.skills) expect(d.about.skillCategories[s.category], s.category).toBeTruthy();
    }
  });

  it("lists the six languages with CEFR levels", () => {
    expect(c.languages.map((l) => `${l.code}:${l.level}`)).toEqual(["ar:native", "en:B2", "fr:B1", "es:A2", "ru:A2", "it:A1–A2"]);
  });
});
