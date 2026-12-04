import { useEffect } from 'react'
import { connect, currentPage, currentPageStructuredDataJson } from 'scrivito'
import { breadcrumbAncestors } from '../utils/breadcrumbAncestors'

const SCRIPT_ID = 'current-page-structured-data'

/** Keeps the structured data script in the document head in sync (client side). */
export const StructuredData = connect(() => {
  const json = currentJson()

  useEffect(() => {
    const existing = document.getElementById(SCRIPT_ID)

    if (!json) {
      // Drop a stale prerendered script that no current page owns
      existing?.remove()
      return
    }

    const script = existing ?? document.createElement('script')
    script.id = SCRIPT_ID
    script.setAttribute('type', 'application/ld+json')
    // "textContent" is not parsed as HTML, so no escaping is needed
    script.textContent = json
    document.head.appendChild(script)

    return () => script.remove()
  }, [json])

  return null
})

/** Renders the structured data script into the <head> during prerendering. */
export const StructuredDataHeadScript = connect(() => {
  const json = currentJson()
  if (!json) return null

  return (
    <script
      id={SCRIPT_ID}
      type="application/ld+json"
      // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml
      dangerouslySetInnerHTML={{ __html: escapeForScriptTag(json) }}
    />
  )
})

// Escapes any "<" as "\u003c" (still the same JSON), so the JSON cannot end
// the surrounding <script> tag early, e.g. with "</script>".
function escapeForScriptTag(json: string): string {
  return json.replaceAll('<', '\\u003c')
}

function currentJson(): string | null {
  const page = currentPage()

  return page
    ? currentPageStructuredDataJson({
        breadcrumbAncestors: breadcrumbAncestors(page),
      })
    : null
}
