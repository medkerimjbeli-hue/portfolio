import { z } from "zod";
import type { FieldDef, ResourceDef } from "./resources";

const httpUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((v) => /^https?:\/\/[^\s]+$/i.test(v), "Must be an http(s) URL");

const optionalUrl = z.union([z.literal(""), httpUrl]).transform((v) => (v === "" ? null : v));
const isoDate = z
  .union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date")])
  .transform((v) => (v === "" ? null : v));

function fieldSchema(f: FieldDef): z.ZodTypeAny {
  const max = f.max ?? 10000;
  const text = (required: boolean) => {
    const base = z.string().trim().max(max, `${f.label}: max ${max} characters`);
    return required ? base.min(1, `${f.label} is required`) : base;
  };
  switch (f.type) {
    case "text":
    case "textarea":
      return f.required ? text(true) : text(false).transform((v) => v || null);
    case "slug":
      return z
        .string()
        .trim()
        .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug may only contain lowercase letters, numbers and hyphens")
        .max(max);
    case "email":
      return z
        .union([z.literal(""), z.string().trim().email("Invalid email").max(254)])
        .transform((v) => (v === "" ? null : v));
    case "localizedText":
    case "localizedTextarea":
      return z.object({ en: text(!!f.required), fr: text(false) });
    case "localizedList":
      return z.object({
        en: z.array(z.string().trim().min(1).max(500)).max(50),
        fr: z.array(z.string().trim().min(1).max(500)).max(50),
      });
    case "select": {
      const values = (f.options ?? []).map((o) => o.value) as [string, ...string[]];
      return z.enum(values);
    }
    case "boolean":
      return z.boolean();
    case "date":
      return isoDate;
    case "number":
      return z.union([z.null(), z.number().int().min(-100000).max(100000)]);
    case "tags":
      return z.array(z.string().trim().min(1).max(60)).max(40);
    case "url":
    case "image":
      return optionalUrl;
    case "images":
      return z.array(httpUrl).max(30);
    case "links":
      return z.array(z.object({ label: z.string().trim().min(1).max(40), url: httpUrl })).max(20);
  }
}

export function buildResourceSchema(resource: ResourceDef) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of resource.fields) shape[f.name] = fieldSchema(f);
  return z.object(shape).strict();
}

/** Convert raw FormData (as produced by the admin form) into typed values. */
export function formDataToValues(resource: ResourceDef, fd: FormData): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const str = (k: string) => {
    const v = fd.get(k);
    return typeof v === "string" ? v : "";
  };
  const lines = (s: string) =>
    s
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
  for (const f of resource.fields) {
    switch (f.type) {
      case "localizedText":
      case "localizedTextarea":
        out[f.name] = { en: str(`${f.name}.en`), fr: str(`${f.name}.fr`) };
        break;
      case "localizedList":
        out[f.name] = { en: lines(str(`${f.name}.en`)), fr: lines(str(`${f.name}.fr`)) };
        break;
      case "boolean":
        out[f.name] = fd.get(f.name) === "on" || fd.get(f.name) === "true";
        break;
      case "number": {
        const raw = str(f.name).trim();
        out[f.name] = raw === "" ? null : Number(raw);
        break;
      }
      case "tags":
        out[f.name] = str(f.name)
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean);
        break;
      case "images":
        out[f.name] = lines(str(f.name));
        break;
      case "links":
        out[f.name] = lines(str(f.name)).map((line) => {
          const [label = "", ...rest] = line.split("|");
          return { label: label.trim(), url: rest.join("|").trim() };
        });
        break;
      default:
        out[f.name] = str(f.name);
    }
  }
  return out;
}

/**
 * Split validated values into main-row columns and (for projects) per-locale translation rows.
 */
export function splitValues(resource: ResourceDef, values: Record<string, unknown>) {
  const row: Record<string, unknown> = {};
  const translations: Record<"en" | "fr", Record<string, unknown>> = { en: {}, fr: {} };
  for (const f of resource.fields) {
    const v = values[f.name];
    if (f.translation) {
      const loc = v as { en: string; fr: string };
      const nullable = f.name.startsWith("seo_");
      translations.en[f.name] = nullable ? loc.en || null : loc.en;
      translations.fr[f.name] = nullable ? loc.fr || null : loc.fr;
    } else row[f.name] = v;
  }
  return { row, translations };
}
