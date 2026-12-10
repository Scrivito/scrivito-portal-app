import { load, Obj, type Widget } from 'scrivito'

// TODO: Remove after v7 migration
export function configureWindowMigrateV6toV7() {
  if (typeof window === 'undefined') return

  // @ts-expect-error not declared on Window
  window.migrateV6toV7 = migrateV6toV7
}

async function migrateV6toV7() {
  const objs = await load(() =>
    Obj.onAllSites().all().andNot('_siteId', 'equals', 'mailing-app').take(),
  )

  objs.forEach((obj) => obj.widgets().forEach(migrateWidget))
}

function migrateWidget(_widget: Widget) {
  // Add widget migrations here
}
