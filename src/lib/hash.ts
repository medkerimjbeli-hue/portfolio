import { createHash } from "node:crypto";

/**
 * Salted SHA-256 used for rate-limit keys (IP addresses, login emails) so raw
 * identifiers are never stored. Output is 64 lowercase hex chars, which the
 * database functions validate.
 */
export function hashKey(value: string): string {
  const salt = process.env.CONTACT_HASH_SALT || "dev-salt-change-me";
  return createHash("sha256").update(`${salt}:${value}`).digest("hex");
}
