import { load, Obj, type Style, type Widget } from 'scrivito'
import { HeadlineWidget } from '../Widgets/HeadlineWidget/HeadlineWidgetClass'
import { ImageWidget } from '../Widgets/ImageWidget/ImageWidgetClass'
import { TextWidget } from '../Widgets/TextWidget/TextWidgetClass'

/** The SDK's Style class exposes this method only internally. */
type MigrationStyle = Style & {
  set(name: string, value: string): MigrationStyle
}

// TODO: Remove after v7 migration
export function configureWindowMigrateV6toV7() {
  if (typeof window === 'undefined') return

  // @ts-expect-error not declared on Window
  window.migrateV6toV7 = migrateV6toV7
}

async function migrateV6toV7() {
  const roots = await load(() =>
    Obj.onAllSites()
      .where('_path', 'equals', '/')
      .andNot('_siteId', 'equals', 'mailing-app')
      .take(),
  )

  for (const root of roots) {
    const siteId = root.siteId()
    if (!siteId) continue

    const objs = await load(() => Obj.onSite(siteId).all().take())
    objs.forEach((obj) => obj.widgets().forEach(migrateWidget))
  }
}

function migrateWidget(widget: Widget) {
  migrateHeadlineWidget(widget)
  migrateImageWidget(widget)
  migrateTextWidget(widget)
}

/** Bootstrap margin-bottom classes, as used by former margin attributes */
const MARGIN_BOTTOM = {
  'mb-0': '0rem',
  'mb-1': '0.25rem',
  'mb-2': '0.5rem',
  'mb-3': '1rem',
  'mb-4': '1.5rem',
  'mb-5': '3rem',
} as const

function migrateHeadlineWidget(widget: Widget) {
  if (!(widget instanceof HeadlineWidget)) return

  const alignment = widget.get('alignment') as string | null
  const margin = widget.get('margin') as keyof typeof MARGIN_BOTTOM | null
  const uppercase = widget.get('uppercase') as boolean
  if (!alignment && !margin && !uppercase) return

  let style = widget.get('headlineStyle') as MigrationStyle

  if (alignment === 'center' || alignment === 'right') {
    style = style.set('textAlign', alignment)
  }

  // mb-2 is the headline's default, which needs no explicit style.
  if (margin && margin !== 'mb-2') {
    style = style.set('marginBottom', MARGIN_BOTTOM[margin])
  }

  if (uppercase) style = style.set('textTransform', 'uppercase')

  widget.update({
    alignment: null,
    headlineStyle: style,
    margin: null,
    uppercase: false,
  })
}

function migrateImageWidget(widget: Widget) {
  if (!(widget instanceof ImageWidget)) return

  const alignment = widget.get('alignment') as string | null
  const height = widget.get('height') as string
  const objectFit = widget.get('objectFit') as string | null
  const width = widget.get('width') as string
  if (!alignment && !height && !objectFit && !width) return

  let style = widget.get('style') as MigrationStyle
  if (alignment === 'center' || alignment === 'right') {
    style = style.set('textAlign', alignment)
  }

  let imageStyle = widget.get('imageStyle') as MigrationStyle
  if (width) imageStyle = imageStyle.set('width', width)
  if (height) {
    imageStyle = imageStyle.set('height', height)

    // objectFit only had an effect with a height, defaulting to contain.
    imageStyle = imageStyle.set(
      'objectFit',
      objectFit === 'cover' ? 'cover' : 'contain',
    )
  }

  widget.update({
    alignment: null,
    height: '',
    imageStyle,
    objectFit: null,
    style,
    width: '',
  })
}

function migrateTextWidget(widget: Widget) {
  if (!(widget instanceof TextWidget)) return

  const alignment = widget.get('alignment') as string | null
  if (!alignment) return

  const style = widget.get('style') as MigrationStyle
  widget.update({
    alignment: null,
    style: alignment === 'left' ? style : style.set('textAlign', alignment),
  })
}
