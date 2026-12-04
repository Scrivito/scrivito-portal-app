import { normalizeSchemaType } from 'scrivito_sdk/common/normalize_schema_type';

// Accepts a JSON-LD "@type" value: a single type or an array of types.
export function isWebSite(type: unknown): boolean {
  return normalizeSchemaType(type).includes('WebSite');
}
