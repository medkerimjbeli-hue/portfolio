import { describe, expect, it } from "vitest";
import { resources, getResource } from "@/lib/admin/resources";
import { buildResourceSchema, formDataToValues, splitValues } from "@/lib/admin/schema";

function fd(entries: Record<string, string>) {
  const f = new FormData();
  for (const [k, v] of Object.entries(entries)) f.set(k, v);
  return f;
}

const projectForm = {
  "title.en": "We Are Ben Arous",
  "title.fr": "We Are Ben Arous",
  slug: "we-are-ben-arous",
  category: "Web Development",
  project_status: "completed",
  status: "published",
  featured: "on",
  sort_order: "0",
  "summary.en": "A platform",
  "summary.fr": "Une plateforme",
  technologies: "Leaflet, OpenStreetMap , ",
  website_url: "https://we-are-ben-arous.netlify.app/en",
  github_url: "",
  gallery: "https://a.example/x.png\n\nhttps://a.example/y.png",
};

describe("admin resource schema", () => {
  const projects = resources.projects!;

  it("parses and validates a full project form", () => {
    const parsed = buildResourceSchema(projects).safeParse(formDataToValues(projects, fd(projectForm)));
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.featured).toBe(true);
    expect(parsed.data.technologies).toEqual(["Leaflet", "OpenStreetMap"]);
    expect(parsed.data.github_url).toBeNull();
    expect(parsed.data.gallery).toHaveLength(2);
    expect(parsed.data.started_on).toBeNull();
  });

  it("splits translated fields into per-locale rows", () => {
    const parsed = buildResourceSchema(projects).parse(formDataToValues(projects, fd(projectForm)));
    const { row, translations } = splitValues(projects, parsed);
    expect(row).not.toHaveProperty("title");
    expect(row.slug).toBe("we-are-ben-arous");
    expect(translations.fr.summary).toBe("Une plateforme");
    expect(translations.en.seo_title).toBeNull();
  });

  it.each([
    ["slug", { slug: "Bad Slug!" }],
    ["website_url", { website_url: "javascript:alert(1)" }],
    ["project_status", { project_status: "hacked" }],
    ["status", { status: "deleted" }],
    ["title", { "title.en": "" }],
  ])("rejects invalid %s", (field, patch) => {
    const parsed = buildResourceSchema(projects).safeParse(formDataToValues(projects, fd({ ...projectForm, ...patch })));
    expect(parsed.success).toBe(false);
    if (!parsed.success) expect(parsed.error.issues.some((i) => i.path[0] === field)).toBe(true);
  });

  it("is strict: unknown columns cannot be injected", () => {
    const values = { ...formDataToValues(projects, fd(projectForm)), id: "00000000-0000-0000-0000-000000000000" };
    expect(buildResourceSchema(projects).safeParse(values).success).toBe(false);
  });

  it("builds a schema for every resource", () => {
    for (const r of Object.values(resources)) expect(() => buildResourceSchema(r)).not.toThrow();
  });

  it("parses social links and localized lists", () => {
    const profile = resources.profiles!;
    const values = formDataToValues(profile, fd({ full_name: "Mohamed Kerim Jbeli", social_links: "LinkedIn | https://linkedin.com/in/x\nGitHub | https://github.com/x" }));
    const parsed = buildResourceSchema(profile).parse(values);
    expect(parsed.social_links).toEqual([
      { label: "LinkedIn", url: "https://linkedin.com/in/x" },
      { label: "GitHub", url: "https://github.com/x" },
    ]);
    const exp = resources.experiences!;
    const ev = formDataToValues(exp, fd({ organization: "Tunivisions ESGITECH", "role.en": "Founding President", kind: "leadership", status: "draft", "responsibilities.en": "Lead\n\nPlan" }));
    expect((ev.responsibilities as { en: string[] }).en).toEqual(["Lead", "Plan"]);
  });

  it("does not resolve prototype keys as resources", () => {
    expect(getResource("__proto__")).toBeNull();
    expect(getResource("constructor")).toBeNull();
    expect(getResource("admins")).toBeNull();
    expect(getResource("contact_messages")).toBeNull();
  });
});
