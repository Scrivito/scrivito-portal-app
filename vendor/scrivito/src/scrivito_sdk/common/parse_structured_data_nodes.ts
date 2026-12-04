import { normalizeSchemaType } from 'scrivito_sdk/common/normalize_schema_type';
import { isJsonObject } from 'scrivito_sdk/common/structured_data_empty_values';

export type StructuredDataNode = Record<string, unknown>;

export const SCHEMA_ORG_CONTEXT = 'https://schema.org';

/**
 * Returns the nodes of a JSON-LD document as they are written: the entries of
 * its "@graph", or the document itself if it has none. Blank input, JSON that
 * is not an object, entries of "@graph" that are not objects, and empty objects
 * have no nodes. Meant for validation, everything else should use
 * `parseStructuredDataNodes`.
 *
 * @throws {SyntaxError} if the JSON-LD is not valid JSON
 */
export function parseRawStructuredDataNodes(
  json: string,
): StructuredDataNode[] {
  if (!json.trim()) return [];

  const root: unknown = JSON.parse(json);
  if (!isJsonObject(root)) return [];

  const nodes: unknown[] = Array.isArray(root['@graph'])
    ? root['@graph']
    : [root];

  return nodes.filter(
    (node): node is StructuredDataNode =>
      isJsonObject(node) && Object.keys(node).length > 0,
  );
}

/**
 * Returns the nodes of a JSON-LD document, see `parseRawStructuredDataNodes`.
 * The "@type" of a node is reduced to its string types, a single one as a
 * string. A node without any string type has no "@type".
 *
 * @throws {SyntaxError} if the JSON-LD is not valid JSON
 */
export function parseStructuredDataNodes(json: string): StructuredDataNode[] {
  return parseRawStructuredDataNodes(json).map(withCleanType);
}

function withCleanType(node: StructuredDataNode): StructuredDataNode {
  const { '@type': type, ...rest } = node;
  const types = normalizeSchemaType(type);
  if (types.length === 0) return rest;

  return { ...node, '@type': types.length === 1 ? types[0] : types };
}
