import { urlFor } from 'scrivito_sdk/app_support/url_for';
import {
  SCHEMA_ORG_CONTEXT,
  StructuredDataNode,
  isCreativeWork,
  isEmptyJsonValue,
  isOrganization,
  isWebSite,
  parseStructuredDataNodes,
  withoutEmptyValues,
} from 'scrivito_sdk/common';
import { Obj } from 'scrivito_sdk/realm';

interface SiteNodes {
  organization?: StructuredDataNode;
  webSite?: StructuredDataNode;
}

/**
 * Whether the class of the obj has both page attributes. Like the UI, this
 * checks the type of the attributes, not only their names: an attribute of
 * another type, e.g. "html" for "structuredData", counts as missing.
 */
export function hasPageAttributes(obj: Obj): boolean {
  return hasAll(obj, {
    structuredData: 'string',
    structuredDataImages: 'referencelist',
  });
}

/** Whether the class of the obj has both site attributes. */
export function hasSiteAttributes(obj: Obj): boolean {
  return hasAll(obj, {
    siteStructuredData: 'string',
    siteOrganizationLogo: 'reference',
  });
}

function hasAll(obj: Obj, types: Record<string, string>): boolean {
  const definitions = obj.attributeDefinitions();

  return Object.entries(types).every(
    ([name, type]) => definitions[name]?.[0] === type,
  );
}

/**
 * The nodes that describe the obj itself, enriched with what the obj knows
 * about the page. The first one is the main node.
 *
 * @throws {SyntaxError} if the structured data of the obj is not valid JSON
 */
export function pageNodes(obj: Obj): StructuredDataNode[] {
  if (!hasPageAttributes(obj)) return [];

  const [main, ...others] = parseStructuredDataNodes(
    stringValue(obj, 'structuredData'),
  );
  if (!main) return [];

  const root = siteRoot(obj);
  const { organization, webSite } =
    (root && tryBuild(() => buildSiteNodes(root))) || {};

  return cleanNodes([
    buildMainNode(obj, main, {
      isPartOf: reference(webSite),
      publisher: reference(organization),
    }),
    ...others,
  ]);
}

/**
 * The Organization and the WebSite of the site of the obj, enriched with what
 * the SDK knows about the site.
 *
 * @throws {SyntaxError} if the structured data of the site is not valid JSON
 */
export function siteNodes(obj: Obj): StructuredDataNode[] {
  const root = siteRoot(obj);
  if (!root) return [];

  const { organization, webSite } = buildSiteNodes(root);

  return cleanNodes([organization, webSite]);
}

/** The root obj of the site of the obj, which holds the site attributes. */
export function siteRoot(obj: Obj): Obj | null {
  const siteId = obj.siteId();

  return siteId === null ? null : Obj.onSite(siteId).root();
}

/**
 * Structured data that is not valid JSON is ignored. Any other error is
 * rethrown, in particular the "content not yet loaded" error, which must not be
 * swallowed.
 */
export function tryBuild<T>(build: () => T): T | undefined {
  try {
    return build();
  } catch (error) {
    if (error instanceof SyntaxError) return;
    throw error;
  }
}

/** A JSON-LD document with a single "@graph". */
export function graphDocument(nodes: StructuredDataNode[]): string {
  return JSON.stringify(
    { '@context': SCHEMA_ORG_CONTEXT, '@graph': nodes },
    null,
    2,
  );
}

function buildSiteNodes(root: Obj): SiteNodes {
  if (!hasSiteAttributes(root)) return {};

  const nodes = parseStructuredDataNodes(
    stringValue(root, 'siteStructuredData'),
  );
  const organization = nodes.find((node) => isOrganization(node['@type']));
  const webSite = nodes.find((node) => isWebSite(node['@type']));
  const siteUrl = urlFor(root);

  // Defaults, which the editor may overwrite, e.g. with an "@id" that is shared
  // with other systems. An empty value of the editor counts as missing.
  const builtOrganization = organization && {
    '@id': `${siteUrl}#organization`,
    url: siteUrl,
    logo: logoUrl(root.get('siteOrganizationLogo')),
    ...withoutEmptyValues(organization),
  };

  const builtWebSite = webSite && {
    publisher: reference(builtOrganization),
    ...withoutEmptyValues(webSite),
    '@id': `${siteUrl}#website`,
    url: siteUrl,
  };

  return { organization: builtOrganization, webSite: builtWebSite };
}

function buildMainNode(
  page: Obj,
  node: StructuredDataNode,
  references: { isPartOf?: { '@id': string }; publisher?: { '@id': string } },
): StructuredDataNode {
  // What the obj knows about the page always wins, as it must match the page.
  // An empty value of the editor counts as missing, so it doesn't overwrite a
  // default.
  const url = urlFor(page);
  const record: StructuredDataNode = {
    ...withoutEmptyValues(node),
    url,
    image: imageUrls(page),
  };
  if (!isCreativeWork(record['@type'])) return record;

  const translations = page
    .versionsOnAllSites()
    .filter((version) => version.id() !== page.id())
    .flatMap((version) => {
      const inLanguage = version.language();
      return inLanguage
        ? [{ '@type': record['@type'], inLanguage, url: urlFor(version) }]
        : [];
    });

  return {
    ...references,
    datePublished: page.firstPublishedAt()?.toISOString(),
    ...record,
    dateModified: page.publishedAt()?.toISOString(),
    inLanguage: page.language() || 'en',
    workTranslation: translations,
  };
}

function imageUrls(page: Obj): string | string[] | undefined {
  const images: unknown = page.get('structuredDataImages');
  if (!Array.isArray(images)) return;

  const urls = images.flatMap((image: unknown) => {
    const url = binaryUrl(image);
    return url ? [url] : [];
  });

  return urls.length > 1 ? urls : urls[0];
}

function logoUrl(logo: unknown): string | undefined {
  return binaryUrl(logo);
}

// Referenced objs that aren't Binary objs, i.e. have no blob, are ignored.
function binaryUrl(obj: unknown): string | undefined {
  if (!(obj instanceof Obj) || !obj.isBinary() || !obj.get('blob')) return;

  return obj.contentUrl();
}

function stringValue(obj: Obj, attributeName: string): string {
  const value: unknown = obj.get(attributeName);

  return typeof value === 'string' ? value : '';
}

/**
 * A reference to a node by its final "@id", or `undefined` if there is no node
 * or it has no usable "@id".
 */
function reference(
  node: StructuredDataNode | undefined,
): { '@id': string } | undefined {
  const id = node?.['@id'];

  return typeof id === 'string' && id ? { '@id': id } : undefined;
}

// Drops the empty values at any depth, e.g. references to nodes that are not
// part of the graph, and the nodes that are empty as a result.
function cleanNodes(
  nodes: Array<StructuredDataNode | undefined>,
): StructuredDataNode[] {
  return nodes.flatMap((node) => {
    const cleaned = node && withoutContext(withoutEmptyValues(node));

    return cleaned && !isEmptyJsonValue(cleaned) ? [cleaned] : [];
  });
}

// The graph provides the context. A node with a different one keeps its own,
// as removing it could change the meaning of the node.
function withoutContext(node: StructuredDataNode): StructuredDataNode {
  if (node['@context'] !== SCHEMA_ORG_CONTEXT) return node;

  const { '@context': _context, ...rest } = node;
  return rest;
}
