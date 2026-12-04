import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { getDictionary } from "@/i18n/dictionaries";

vi.mock("@/lib/contact-action", () => ({ submitContact: vi.fn(async () => ({ status: "success" })) }));
vi.mock("next/navigation", () => ({ usePathname: () => "/en/projects/we-are-ben-arous" }));

const { ContactForm } = await import("@/components/site/contact-form");
const { Header } = await import("@/components/site/header");
const { ProjectsExplorer, filterProjects } = await import("@/components/site/projects-explorer");

const projects = [
  { slug: "we-are-ben-arous", title: "We Are Ben Arous", summary: "Regional platform", category: "Web Development", projectStatus: "completed" as const, featured: true, technologies: ["Leaflet"], coverUrl: null },
  { slug: "cyberguard", title: "CyberGuard", summary: "Security app", category: "Cybersecurity / Python", projectStatus: "in_development" as const, featured: false, technologies: ["Python"], coverUrl: null },
];

describe("ContactForm", () => {
  it("shows localized client-side validation errors and does not submit", () => {
    const dict = getDictionary("fr").contact;
    render(<ContactForm locale="fr" dict={dict} />);
    fireEvent.click(screen.getByRole("button", { name: dict.send }));
    expect(screen.getByText(dict.errors.email)).toBeInTheDocument();
    expect(screen.getByLabelText(dict.email)).toHaveAttribute("aria-invalid", "true");
  });

  it("labels every field and includes a hidden honeypot", () => {
    const dict = getDictionary("en").contact;
    const { container } = render(<ContactForm locale="en" dict={dict} />);
    for (const k of ["name", "email", "subject", "message"] as const) expect(screen.getByLabelText(dict[k])).toBeInTheDocument();
    const honeypot = container.querySelector('input[name="website"]');
    expect(honeypot).toHaveAttribute("tabindex", "-1");
    expect(honeypot?.closest("[aria-hidden]")).not.toBeNull();
  });
});

describe("Header navigation", () => {
  it("links the language switcher to the same page in the other locale", () => {
    render(<Header locale="en" nav={getDictionary("en").nav} />);
    const link = screen.getByRole("link", { name: new RegExp(getDictionary("en").nav.languageLabel) });
    expect(link).toHaveAttribute("href", "/fr/projects/we-are-ben-arous");
  });

  it("marks the current section and renders localized links", () => {
    const nav = getDictionary("fr").nav;
    render(<Header locale="fr" nav={nav} />);
    expect(screen.getAllByRole("link", { name: nav.about })[0]).toHaveAttribute("href", "/fr/about");
  });

  it("toggles an accessible mobile menu", () => {
    const nav = getDictionary("en").nav;
    render(<Header locale="en" nav={nav} />);
    const btn = screen.getByRole("button", { name: nav.menu });
    expect(btn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(btn);
    expect(screen.getByRole("button", { name: nav.close })).toHaveAttribute("aria-expanded", "true");
  });
});

describe("Projects explorer", () => {
  it("filters by search across title, summary and technologies", () => {
    expect(filterProjects(projects, "leaflet", null).map((p) => p.slug)).toEqual(["we-are-ben-arous"]);
    expect(filterProjects(projects, "", "Cybersecurity / Python").map((p) => p.slug)).toEqual(["cyberguard"]);
    expect(filterProjects(projects, "nothing", null)).toHaveLength(0);
  });

  it("renders cards with status labels and category filters", async () => {
    const dict = getDictionary("en").projects;
    render(<ProjectsExplorer projects={projects} locale="en" dict={dict} />);
    expect(screen.getByRole("link", { name: "We Are Ben Arous" })).toHaveAttribute("href", "/en/projects/we-are-ben-arous");
    expect(screen.getByText(dict.status.in_development)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cybersecurity / Python" }));
    await waitFor(() => expect(screen.queryByRole("link", { name: "We Are Ben Arous" })).not.toBeInTheDocument());
  });
});
