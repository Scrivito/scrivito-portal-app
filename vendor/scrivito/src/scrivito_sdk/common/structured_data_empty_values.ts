import type { StructuredDataNode } from 'scrivito_sdk/common/parse_structured_data_nodes';

/** Whether the value is a plain JSON object, so neither `null` nor an array. */
export function isJsonObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Whether the value carries no information: `null`, `undefined`, a blank
 * string, an empty array or an empty object.
 */
export function isEmptyJsonValue(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;

  return isJsonObject(value) && Object.keys(value).length === 0;
}

/**
 * The node without its empty properties, at any depth: empty properties of
 * nested objects and empty entries of arrays as well. A container that only had
 * empty parts is empty itself, so it is dropped as well.
 */
export function withoutEmptyValues(
  node: StructuredDataNode,
): StructuredDataNode {
  return Object.fromEntries(
    Object.entries(node)
      .map(([key, value]) => [key, withoutEmptyParts(value)])
      .filter(([, value]) => !isEmptyJsonValue(value)),
  );
}

function withoutEmptyParts(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value
      .map(withoutEmptyParts)
      .filter((item) => !isEmptyJsonValue(item));
  }

  return isJsonObject(value) ? withoutEmptyValues(value) : value;
}
