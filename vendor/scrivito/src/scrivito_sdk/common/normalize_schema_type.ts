/**
 * The types of a JSON-LD "@type" value as an array. The value is either a
 * single type or an array of types, e.g. `["Article", "LearningResource"]`.
 * Anything that is not a string is dropped.
 */
export function normalizeSchemaType(type: unknown): string[] {
  return [type].flat().filter((name) => typeof name === 'string');
}
