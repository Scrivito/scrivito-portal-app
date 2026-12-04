import { currentPage } from 'scrivito_sdk/app_support/current_page';
import {
  graphDocument,
  pageNodes,
  siteNodes,
  tryBuild,
} from 'scrivito_sdk/app_support/structured_data_nodes';
import { urlFor } from 'scrivito_sdk/app_support/url_for';
import {
  StructuredDataNode,
  throwInvalidArgumentsError,
} from 'scrivito_sdk/common';
import { Obj } from 'scrivito_sdk/realm';

/**
 * Builds the structured data for the current page, including the nodes of its
 * site. Structured data that is not valid JSON is ignored.
 *
 * This function is reactive, so it works inside `connect` and `load`. Outside
 * of them, it throws if content is not yet loaded.
 *
 * The result is a schema.org JSON-LD document with a single `@graph`: the
 * nodes of the page, a
 * {@link https://schema.org/BreadcrumbList | BreadcrumbList}, and the
 * {@link https://schema.org/Organization | Organization} and
 * {@link https://schema.org/WebSite | WebSite} of the site. Each of them is
 * only included if it is available.
 *
 * Sources, by attribute name and type:
 * - `structuredData` (`'string'`, every page): the nodes that describe the
 *   page, as a JSON-LD object with either a single node or a `@graph` of
 *   nodes. The single node, or the first node of the `@graph`, describes the
 *   page itself (the "main node").
 * - `structuredDataImages` (`'referencelist'` of Binary objs, e.g. `Image`,
 *   every page): the images of the main node.
 * - `siteStructuredData` (`'string'`, on the root obj of the current page's
 *   site): the site-wide nodes, in the same format as `structuredData`. The
 *   first Organization and the first WebSite are used, all others are ignored.
 * - `siteOrganizationLogo` (`'reference'` to a Binary obj, e.g. `Image`, on
 *   the root obj of the current page's site): the logo of the Organization.
 *
 * The page attributes are only used if the class of the page has both of them,
 * and the site attributes only if the class of the root obj has both of them.
 *
 * The main node is enriched with what the Obj knows about the page, such as
 * its dates and language versions.
 *
 * The breadcrumb ends with the current page, and its items are named by their
 * `title`. A page without ancestors, such as the root, has none.
 *
 * @param options - `breadcrumbAncestors`: the ancestors of the current page
 * that make up its breadcrumb, from the root down to the parent. Defaults to
 * `currentPage().ancestors()`. Pass an empty array for no breadcrumb.
 * Should match the visible breadcrumb. Entries that are `null` are skipped.
 * @returns The JSON-LD document as a string, or `null` if there is no current
 * page or none of the nodes is available. If neither the page nor the site has
 * structured data, the result only contains the BreadcrumbList. The string is
 * not escaped: before writing it into HTML markup, e.g. a
 * `<script type="application/ld+json">` tag, escape any `<`, so the JSON
 * cannot end the tag early.
 *
 * @public
 */
export function currentPageStructuredDataJson(options?: {
  breadcrumbAncestors?: Array<Obj | null>;
}): string | null {
  const breadcrumbAncestors = options?.breadcrumbAncestors;
  checkBreadcrumbAncestors(breadcrumbAncestors);

  const page = currentPage();
  if (!page) return null;

  const nodes = [
    ...(tryBuild(() => pageNodes(page)) ?? []),
    // The BreadcrumbList has no "@id", so no other node refers to it.
    ...breadcrumbList(page, breadcrumbAncestors),
    ...(tryBuild(() => siteNodes(page)) ?? []),
  ];

  return nodes.length > 0 ? graphDocument(nodes) : null;
}

// Items without a title are left out, because a "ListItem" needs a name. A
// page without a title has no breadcrumb, because the trail would end at its
// parent and wrongly claim that the parent is the current page.
function breadcrumbList(
  page: Obj,
  breadcrumbAncestors: Array<Obj | null> | undefined,
): StructuredDataNode[] {
  if (!titleOf(page)) return [];

  const ancestors = (breadcrumbAncestors ?? page.ancestors()).filter(
    (ancestor): ancestor is Obj => ancestor !== null,
  );
  const trail = [...ancestors, page].flatMap((obj) => {
    const name = titleOf(obj);
    return name ? [{ name, item: urlFor(obj) }] : [];
  });
  if (trail.length < 2) return [];

  return [
    {
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        ...item,
      })),
    },
  ];
}

function titleOf(obj: Obj): string {
  const title: unknown = obj.get('title');

  return typeof title === 'string' ? title.trim() : '';
}

function checkBreadcrumbAncestors(breadcrumbAncestors: unknown): void {
  if (breadcrumbAncestors === undefined) return;

  if (
    !Array.isArray(breadcrumbAncestors) ||
    !breadcrumbAncestors.every((item) => item === null || item instanceof Obj)
  ) {
    throwInvalidArgumentsError(
      'currentPageStructuredDataJson',
      "'breadcrumbAncestors' must be an array of 'Obj' or 'null'",
      { docPermalink: 'js-sdk/currentPageStructuredDataJson' },
    );
  }
}
