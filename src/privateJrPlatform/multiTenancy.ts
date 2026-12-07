const location = typeof window !== 'undefined' ? window.location : undefined

const INSTANCE_ALIAS: Partial<Record<string, string>> = {
  'tynacoon.com': '13b78a0a81072f996f5010bb59b48957',
  'www.tynacoon.com': '13b78a0a81072f996f5010bb59b48957',
  'my.justrelate.com': '6d226c03f32a8ea4e8ae8e5cbe6c6e2c',
  'my-beta.justrelate.com': '6d226c03f32a8ea4e8ae8e5cbe6c6e2c',
  'keller-gdpr.justrelate.io': 'd0729905a82344378749eb68b834e83c',
  'datenverarbeitung.keller-lufttechnik.de': 'd0729905a82344378749eb68b834e83c',
  'ferber-gdpr.justrelate.de': '7a1755b4e2b04aabf8322ed203296b8e',
  'mhc-portal-staging.justrelate.io': 'c560da2d3a394e69b9e688a2aba514e1',
  'mhc-portal.justrelate.io': 'c560da2d3a394e69b9e688a2aba514e1',
}

export function getJrPlatformInstanceId(): string | null {
  const scrivitoInstance = import.meta.env.SCRIVITO_INSTANCE_ID
  if (scrivitoInstance) return scrivitoInstance

  const hostnameInstance = instanceFromHostname()
  if (hostnameInstance) return hostnameInstance

  if (!location) return null

  const pathInstance = location.pathname.match(/^\/([0-9a-f]{32})\b/)?.[1]
  const queryInstance = new URLSearchParams(location.search).get('instanceId')
  const instance = pathInstance || queryInstance

  return instance
}

export function getJrPlatformInstanceBaseUrl(origin: string): string {
  if (!isMultitenancyEnabled()) return origin

  const instanceId = getJrPlatformInstanceId()
  if (!instanceId) throw new Error('Could not determine instance!')

  return `${origin}/${instanceId}`
}

function isMultitenancyEnabled(): boolean {
  return !import.meta.env.SCRIVITO_INSTANCE_ID && !instanceFromHostname()
}

export function instanceFromHostname() {
  return (location && INSTANCE_ALIAS[location.hostname]) ?? null
}
