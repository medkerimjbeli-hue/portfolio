/**
 * Declarative admin resource definitions. Each resource describes its table and form
 * fields; the same definition drives the admin UI and the server-side Zod validation,
 * so there is one source of truth for what may be written to each table.
 */

/** Must match the `skills_category_check` constraint (see the 20261204 migration). */
export const SKILL_CATEGORIES = ["programming", "frameworks", "security", "tools", "media", "leadership", "development", "cybersecurity", "entrepreneurship", "other"];
export type FieldType =
  | "text"
  | "textarea"
  | "localizedText"
  | "localizedTextarea"
  | "localizedList"
  | "select"
  | "boolean"
  | "date"
  | "number"
  | "tags"
  | "url"
  | "image"
  | "images"
  | "email"
  | "slug"
  | "links";

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  max?: number;
  options?: { value: string; label: string }[];
  help?: string;
  /** Stored in the project_translations table instead of the main row. */
  translation?: boolean;
}

export interface ResourceDef {
  key: string;
  table: string;
  label: string;
  singular: string;
  /** Column (or localized column) shown as row title in lists. */
  titleField: string;
  searchFields: string[];
  orderBy: { column: string; ascending: boolean };
  fields: FieldDef[];
  hasStatus: boolean;
  previewPath?: (row: Record<string, unknown>) => string | null;
  singleton?: boolean;
}

const statusOptions = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "archived", label: "Archived" },
];

const statusField: FieldDef = { name: "status", label: "Status", type: "select", options: statusOptions, required: true };
const sortField: FieldDef = { name: "sort_order", label: "Sort order", type: "number", help: "Lower numbers appear first." };

export const resources: Record<string, ResourceDef> = {
  projects: {
    key: "projects",
    table: "projects",
    label: "Projects",
    singular: "Project",
    titleField: "title",
    searchFields: ["slug", "category"],
    orderBy: { column: "sort_order", ascending: true },
    hasStatus: true,
    previewPath: (row) => (row.id ? `/admin/preview/projects/${row.id}` : null),
    fields: [
      { name: "title", label: "Title", type: "localizedText", required: true, max: 160, translation: true },
      { name: "slug", label: "Slug", type: "slug", required: true, max: 80, help: "Lowercase letters, numbers and hyphens. Used in the URL." },
      { name: "category", label: "Category", type: "text", required: true, max: 80 },
      {
        name: "project_status",
        label: "Project status",
        type: "select",
        required: true,
        options: [
          { value: "completed", label: "Completed" },
          { value: "in_development", label: "In development" },
          { value: "archived", label: "Archived" },
          { value: "pending_verification", label: "Pending verification" },
        ],
      },
      statusField,
      { name: "featured", label: "Featured on homepage", type: "boolean" },
      sortField,
      { name: "summary", label: "Summary", type: "localizedTextarea", max: 600, translation: true },
      { name: "description", label: "Description", type: "localizedTextarea", max: 10000, translation: true },
      { name: "objectives", label: "Objectives", type: "localizedTextarea", max: 5000, translation: true },
      { name: "challenges", label: "Challenges", type: "localizedTextarea", max: 5000, translation: true },
      { name: "solutions", label: "Solutions", type: "localizedTextarea", max: 5000, translation: true },
      { name: "results", label: "Results & outcomes", type: "localizedTextarea", max: 5000, translation: true },
      { name: "technologies", label: "Technologies", type: "tags", help: "Comma separated." },
      { name: "cover_url", label: "Cover image", type: "image" },
      { name: "gallery", label: "Gallery / screenshots", type: "images" },
      { name: "website_url", label: "Website", type: "url" },
      { name: "github_url", label: "GitHub", type: "url" },
      { name: "started_on", label: "Started", type: "date" },
      { name: "completed_on", label: "Completed", type: "date" },
      { name: "seo_title", label: "SEO title", type: "localizedText", max: 70, translation: true },
      { name: "seo_description", label: "SEO description", type: "localizedTextarea", max: 170, translation: true },
    ],
  },
  experiences: {
    key: "experiences",
    previewPath: (row) => (row.id ? `/admin/preview/experiences/${row.id}` : null),
    table: "experiences",
    label: "Experience",
    singular: "Experience",
    titleField: "organization",
    searchFields: ["organization"],
    orderBy: { column: "sort_order", ascending: true },
    hasStatus: true,
    fields: [
      { name: "organization", label: "Organization", type: "text", required: true, max: 160 },
      { name: "role", label: "Position", type: "localizedText", required: true, max: 160 },
      {
        name: "kind",
        label: "Type",
        type: "select",
        required: true,
        options: [
          { value: "employment", label: "Employment" },
          { value: "volunteering", label: "Volunteering" },
          { value: "leadership", label: "Leadership" },
          { value: "other", label: "Other" },
        ],
      },
      statusField,
      sortField,
      { name: "description", label: "Description", type: "localizedTextarea", max: 5000 },
      { name: "responsibilities", label: "Responsibilities", type: "localizedList", help: "One per line." },
      { name: "location", label: "Location", type: "text", max: 120 },
      { name: "start_date", label: "Start date", type: "date" },
      { name: "end_date", label: "End date", type: "date" },
      { name: "is_current", label: "Current position", type: "boolean" },
      { name: "media_url", label: "Image", type: "image" },
      { name: "link_url", label: "Link", type: "url" },
    ],
  },
  achievements: {
    key: "achievements",
    previewPath: (row) => (row.id ? `/admin/preview/achievements/${row.id}` : null),
    table: "achievements",
    label: "Achievements",
    singular: "Achievement",
    titleField: "title",
    searchFields: ["issuer"],
    orderBy: { column: "sort_order", ascending: true },
    hasStatus: true,
    fields: [
      { name: "title", label: "Title", type: "localizedText", required: true, max: 200 },
      {
        name: "kind",
        label: "Type",
        type: "select",
        required: true,
        options: [
          { value: "competition", label: "Competition" },
          { value: "award", label: "Award" },
          { value: "academic", label: "Academic" },
          { value: "milestone", label: "Learning milestone" },
          { value: "other", label: "Other" },
        ],
      },
      statusField,
      sortField,
      { name: "description", label: "Description", type: "localizedTextarea", max: 5000 },
      { name: "issuer", label: "Issuer / organizer", type: "text", max: 160 },
      { name: "achieved_on", label: "Date", type: "date" },
      { name: "evidence_url", label: "Evidence link", type: "url" },
      { name: "image_url", label: "Image", type: "image" },
    ],
  },
  education: {
    key: "education",
    previewPath: (row) => (row.id ? `/admin/preview/education/${row.id}` : null),
    table: "education",
    label: "Education",
    singular: "Education entry",
    titleField: "institution",
    searchFields: ["institution"],
    orderBy: { column: "sort_order", ascending: true },
    hasStatus: true,
    fields: [
      { name: "institution", label: "Institution", type: "text", required: true, max: 160 },
      { name: "degree", label: "Degree", type: "localizedText", max: 160 },
      { name: "field", label: "Field of study", type: "localizedText", max: 160 },
      statusField,
      sortField,
      { name: "description", label: "Description", type: "localizedTextarea", max: 5000 },
      { name: "start_date", label: "Start date", type: "date" },
      { name: "end_date", label: "End date", type: "date" },
      { name: "is_current", label: "Currently enrolled", type: "boolean" },
    ],
  },
  skills: {
    key: "skills",
    previewPath: (row) => (row.id ? `/admin/preview/skills/${row.id}` : null),
    table: "skills",
    label: "Skills",
    singular: "Skill",
    titleField: "name",
    searchFields: ["name", "category"],
    orderBy: { column: "sort_order", ascending: true },
    hasStatus: true,
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 80 },
      {
        name: "category",
        label: "Category",
        type: "select",
        required: true,
        options: SKILL_CATEGORIES.map((v) => ({
          value: v,
          label: v[0]!.toUpperCase() + v.slice(1),
        })),
      },
      { name: "level", label: "Level (1–5)", type: "number" },
      statusField,
      sortField,
    ],
  },
  certifications: {
    key: "certifications",
    previewPath: (row) => (row.id ? `/admin/preview/certifications/${row.id}` : null),
    table: "certifications",
    label: "Certifications",
    singular: "Certification",
    titleField: "name",
    searchFields: ["issuer", "credential_id"],
    orderBy: { column: "sort_order", ascending: true },
    hasStatus: true,
    fields: [
      { name: "name", label: "Name", type: "localizedText", required: true, max: 200 },
      { name: "issuer", label: "Issuer", type: "text", required: true, max: 160 },
      statusField,
      sortField,
      { name: "issued_on", label: "Issued", type: "date" },
      { name: "expires_on", label: "Expires", type: "date" },
      { name: "credential_id", label: "Credential ID", type: "text", max: 120 },
      { name: "credential_url", label: "Credential URL", type: "url" },
      { name: "image_url", label: "Image", type: "image" },
    ],
  },
  profiles: {
    key: "profiles",
    table: "profiles",
    label: "Profile",
    singular: "Profile",
    titleField: "full_name",
    searchFields: ["full_name"],
    orderBy: { column: "created_at", ascending: true },
    hasStatus: false,
    singleton: true,
    fields: [
      { name: "full_name", label: "Full name", type: "text", required: true, max: 120 },
      { name: "headline", label: "Headline", type: "localizedText", max: 160 },
      { name: "intro", label: "Introduction (hero)", type: "localizedTextarea", max: 600 },
      { name: "biography", label: "Biography", type: "localizedTextarea", max: 10000 },
      { name: "journey", label: "Development journey", type: "localizedTextarea", max: 5000 },
      { name: "interests", label: "Technical interests", type: "localizedTextarea", max: 3000 },
      { name: "cybersecurity", label: "Cybersecurity interests", type: "localizedTextarea", max: 3000 },
      { name: "entrepreneurship", label: "Entrepreneurship", type: "localizedTextarea", max: 3000 },
      { name: "objectives", label: "Professional objectives", type: "localizedTextarea", max: 3000 },
      { name: "location", label: "Location", type: "text", max: 120 },
      { name: "email", label: "Public email", type: "email" },
      { name: "portrait_url", label: "Portrait", type: "image" },
      { name: "social_links", label: "Social links", type: "links", help: "LinkedIn, GitHub, …" },
    ],
  },
};

export const resourceKeys = Object.keys(resources);
export function getResource(key: string): ResourceDef | null {
  return Object.prototype.hasOwnProperty.call(resources, key) ? resources[key]! : null;
}
