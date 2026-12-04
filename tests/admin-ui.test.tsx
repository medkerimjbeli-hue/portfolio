import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }), usePathname: () => "/admin/projects" }));
vi.mock("@/lib/admin/actions", () => ({ deleteResource: vi.fn(), setResourceStatus: vi.fn(), toggleFeatured: vi.fn() }));

const { queryItems, ResourceTable, PAGE_SIZE } = await import("@/components/admin/resource-table");
const { Reveal } = await import("@/components/motion/reveal");

const items = Array.from({ length: 32 }, (_, i) => ({
  id: `id-${i}`,
  title: `Item ${String(i).padStart(2, "0")}`,
  subtitle: i % 2 ? "web" : "security",
  status: i % 3 === 0 ? "draft" : "published",
  updatedAt: new Date(2026, 0, i + 1).toISOString(),
  previewHref: null,
}));

describe("admin list querying", () => {
  it("paginates", () => {
    const r = queryItems(items, { query: "", status: "all", sort: "order", page: 1 });
    expect(r.rows).toHaveLength(PAGE_SIZE);
    expect(r.pages).toBe(Math.ceil(32 / PAGE_SIZE));
    const last = queryItems(items, { query: "", status: "all", sort: "order", page: 99 });
    expect(last.page).toBe(last.pages);
    expect(last.rows.length).toBe(32 - PAGE_SIZE * (last.pages - 1));
  });

  it("filters by status and search", () => {
    const r = queryItems(items, { query: "security", status: "draft", sort: "order", page: 1 });
    expect(r.rows.every((x) => x.status === "draft" && x.subtitle === "security")).toBe(true);
    expect(r.total).toBeGreaterThan(0);
  });

  it("sorts by title and by most recently updated", () => {
    const byTitle = queryItems([...items].reverse(), { query: "", status: "all", sort: "title", page: 1 });
    expect(byTitle.rows[0]?.title).toBe("Item 00");
    const recent = queryItems(items, { query: "", status: "all", sort: "updated", page: 1 });
    expect(recent.rows[0]?.title).toBe("Item 31");
  });

  it("renders pagination controls and moves between pages", () => {
    render(<ResourceTable resourceKey="projects" singular="Project" items={items} />);
    expect(screen.getByText(`Page 1 of 3`)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Next/ }));
    expect(screen.getByText(`Page 2 of 3`)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Item 15" })).toBeInTheDocument();
  });

  it("shows a helpful empty state", () => {
    render(<ResourceTable resourceKey="skills" singular="Skill" items={[]} />);
    expect(screen.getByText("No skill entries yet.")).toBeInTheDocument();
  });
});

describe("Reveal", () => {
  it("renders content server-side without inline hiding styles (visible without JS)", () => {
    const { container } = render(<Reveal delay={0.2}>Hello</Reveal>);
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveClass("reveal");
    expect(el.style.opacity).toBe("");
    expect(el.style.getPropertyValue("--reveal-delay")).toBe("0.2s");
    expect(el).toHaveTextContent("Hello");
  });
});
