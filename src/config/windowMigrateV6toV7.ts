import { load, Obj, type Style, type Widget } from 'scrivito'
import { TextWidget } from '../Widgets/TextWidget/TextWidgetClass'

/** The SDK's Style class exposes this method only internally. */
interface StyleInternals {
  set(name: 'textAlign', value: string): Style
}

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

function migrateWidget(widget: Widget) {
  migrateTextWidget(widget)
}

function migrateTextWidget(widget: Widget) {
  if (!(widget instanceof TextWidget)) return

  const alignment = widget.get('alignment') as string | null
  if (!alignment) return

  const style = widget.get('style') as Style & StyleInternals
  widget.update({
    alignment: null,
    style: alignment === 'left' ? style : style.set('textAlign', alignment),
  })
}
