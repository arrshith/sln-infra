import { randomUUID } from "node:crypto";

/**
 * Identifier generation, kept in its own module with no framework imports.
 *
 * `scripts/create-admin.mjs` runs straight from source with Node's type
 * stripping, so anything it touches has to be importable outside Next — a
 * module that reaches `next/headers` cannot be loaded from a plain script.
 */
export function newUserId(): string {
  return randomUUID();
}
