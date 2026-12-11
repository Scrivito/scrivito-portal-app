import { useEffect } from 'react'
import { connect, currentPage, getInstanceId, isEditorLoggedIn } from 'scrivito'
import { ensureString } from '../utils/ensureString'

declare global {
  interface Window {
    et_eC_Wrapper?: (params: {
      et_et: string
      et_page_identifier: string | null
      et_pagename: string
    }) => void
  }
}

export const CurrentPageTracking = connect(function CurrentPageTracking() {
  const objId = currentPage()?.id()
  const title = ensureString(currentPage()?.get('title'))

  useEffect(() => {
    if (objId === undefined) return

    trackPageview(objId, title || window.location.href)
  }, [objId, title])

  return null
})

export function NotFoundErrorPageTracking() {
  useEffect(() => {
    trackPageview(null, window.location.href)
  }, [])

  return null
}

function trackPageview(pageIdentifier: string | null, pageName: string) {
  if (isEditorLoggedIn()) return

  window._etrackerOnReady ??= []
  window._etrackerOnReady.push(() => {
    window.et_eC_Wrapper?.({
      et_et: getInstanceId(),
      et_page_identifier: pageIdentifier,
      et_pagename: pageName,
    })
  })
}
