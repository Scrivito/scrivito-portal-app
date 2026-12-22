import { load, Obj, type Style, type Widget } from 'scrivito'
import { isHomepage } from '../Objs/Homepage/HomepageObjClass'
import { ButtonWidget } from '../Widgets/ButtonWidget/ButtonWidgetClass'
import { CardWidget } from '../Widgets/CardWidget/CardWidgetClass'
import { CheckoutButtonWidget } from '../Widgets/CheckoutButtonWidget/CheckoutButtonWidgetClass'
import { HeadlineWidget } from '../Widgets/HeadlineWidget/HeadlineWidgetClass'
import { IconContainerWidget } from '../Widgets/IconContainerWidget/IconContainerWidgetClass'
import { IconWidget } from '../Widgets/IconWidget/IconWidgetClass'
import { ImageWidget } from '../Widgets/ImageWidget/ImageWidgetClass'
import { LogInButtonWidget } from '../Widgets/LogInButtonWidget/LogInButtonWidgetClass'
import { SectionWidget } from '../Widgets/SectionWidget/SectionWidgetClass'
import { SliderWidget } from '../Widgets/SliderWidget/SliderWidgetClass'
import { SpaceWidget } from '../Widgets/SpaceWidget/SpaceWidgetClass'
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

    const radius = portalRadius(root)
    const objs = await load(() => Obj.onSite(siteId).all().take())

    objs.forEach((obj) =>
      obj.widgets().forEach((widget) => migrateWidget(widget, radius)),
    )
  }
}

function migrateWidget(widget: Widget, portalRadius: string) {
  migrateButtonWidgets(widget)
  migrateCardWidget(widget, portalRadius)
  migrateHeadlineWidget(widget)
  migrateIconWidget(widget)
  migrateImageWidget(widget, portalRadius)
  migrateSectionWidget(widget)
  migrateSliderWidget(widget)
  migrateSpaceWidget(widget)
  migrateTextWidget(widget)
}

/** --radius-portal of a site, as computed by DesignAdjustments */
function portalRadius(root: Obj): string {
  /** Site default for rounded corners (--radius-portal in index.css) */
  const DEFAULT_PORTAL_RADIUS = '8.5px'

  if (!isHomepage(root)) return DEFAULT_PORTAL_RADIUS

  const siteBorderRadius = root.get('siteBorderRadius')
  if (siteBorderRadius) return siteBorderRadius

  return root.get('siteRoundedCorners') ? DEFAULT_PORTAL_RADIUS : '0px'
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

/** Bootstrap padding classes, as used by former padding attributes */
const PADDING = {
  'p-0': '0rem',
  'p-1': '0.25rem',
  'p-2': '0.5rem',
  'p-3': '1rem',
  'p-4': '1.5rem',
  'p-5': '3rem',
} as const

function migrateButtonWidgets(widget: Widget) {
  if (
    ![ButtonWidget, CheckoutButtonWidget, LogInButtonWidget].some(
      (widgetClass) => widget instanceof widgetClass,
    )
  ) {
    return
  }

  const alignment = widget.get('alignment') as string | null
  const buttonSize = widget.get('buttonSize') as string | null
  if (!alignment && !buttonSize) return

  // left is the button's default, which needs no explicit style.
  let style = widget.get('style') as MigrationStyle
  if (alignment === 'center' || alignment === 'right') {
    style = style.set('textAlign', alignment)
  }

  widget.update({
    alignment: null,
    buttonSize: null,
    buttonStyle: migrateButtonStyle(widget, {
      fullWidth: alignment === 'block',
      buttonSize,
    }),
    style,
  })
}

/** Padding and font size of the former small and large button sizes */
const BUTTON_SIZE = {
  small: { paddingX: '0.5rem', paddingY: '0.25rem', fontSize: '0.875rem' },
  large: { paddingX: '1rem', paddingY: '0.5rem', fontSize: '1.25rem' },
} as const

/** The widget's buttonStyle with the former full width and button size */
function migrateButtonStyle(
  widget: Widget,
  { fullWidth, buttonSize }: { fullWidth: boolean; buttonSize: string | null },
): MigrationStyle {
  let style = widget.get('buttonStyle') as MigrationStyle
  if (fullWidth) style = style.set('width', '100%')

  // medium is the button's default via the btn-portal class, which needs no
  // explicit style.
  if (buttonSize === 'small' || buttonSize === 'large') {
    const { paddingX, paddingY, fontSize } = BUTTON_SIZE[buttonSize]
    style = style
      .set('paddingTop', paddingY)
      .set('paddingRight', paddingX)
      .set('paddingBottom', paddingY)
      .set('paddingLeft', paddingX)
      .set('fontSize', fontSize)
  }

  return style
}

function migrateCardWidget(widget: Widget, portalRadius: string) {
  if (!(widget instanceof CardWidget)) return

  if (isImageOnlyCard(widget)) {
    convertCardToImageWidget(widget, portalRadius)
    return
  }

  const margin = widget.get('margin') as keyof typeof MARGIN_BOTTOM | null
  const padding = widget.get('padding') as keyof typeof PADDING | null

  let style = widget.get('style') as MigrationStyle

  // mb-4 is the card's default, which needs no explicit style.
  if (margin && margin !== 'mb-4') {
    style = style.set('marginBottom', MARGIN_BOTTOM[margin])
  }

  let contentStyle = widget.get('contentStyle') as MigrationStyle

  // p-4 is the card body's default, which needs no explicit style.
  if (padding && padding !== 'p-4') {
    const value = PADDING[padding]
    contentStyle = contentStyle
      .set('paddingTop', value)
      .set('paddingRight', value)
      .set('paddingBottom', value)
      .set('paddingLeft', value)
  }

  // cardBody and cardFooter are renamed to content and footer, like the
  // widget lists of other widgets. Emptying them makes a rerun a no-op.
  const cardBody = widget.get('cardBody') as Widget[]
  const cardFooter = widget.get('cardFooter') as Widget[]
  const content = widget.get('content') as Widget[]
  const footer = widget.get('footer') as Widget[]

  widget.update({
    cardBody: [],
    cardExtended: false, // Dropped without replacement
    cardFooter: [],
    content: [...content, ...cardBody],
    contentStyle,
    footer: [...footer, ...cardFooter],
    margin: null,
    padding: null,
    style,
  })
}

/** A card that shows nothing but its top image */
function isImageOnlyCard(card: InstanceType<typeof CardWidget>): boolean {
  return (
    !!card.get('image') &&
    card.get('cardBody').length === 0 &&
    !card.get('showFooter') &&
    !card.get('backgroundImage') &&
    card.get('backgroundColor') === 'transparent' &&
    card.get('padding') === 'p-0'
  )
}

/**
 * Replaces an image-only card by an ImageWidget, which shows the image the
 * same way: 200px high, filling the width (object-cover) and with the card's
 * rounded corners. The transparent card had no shadow and its empty body has
 * no height, so only the card's margin remains.
 */
function convertCardToImageWidget(
  card: InstanceType<typeof CardWidget>,
  portalRadius: string,
) {
  const image = new ImageWidget({
    image: card.get('image'),
    link: card.get('linkTo'),
  })
  replaceWidget(card, image)

  // A new widget's attributes can only be read after it has been saved.
  let imageStyle = (image.get('imageStyle') as MigrationStyle)
    .set('width', '100%')
    .set('height', '200px')
    .set('objectFit', 'cover')

  // A radius of 0px is the image's default, which needs no explicit style.
  if (portalRadius !== '0px') {
    imageStyle = imageStyle
      .set('borderTopLeftRadius', portalRadius)
      .set('borderTopRightRadius', portalRadius)
      .set('borderBottomRightRadius', portalRadius)
      .set('borderBottomLeftRadius', portalRadius)
  }

  // mb-0 equals the image's default, which needs no explicit style.
  const margin =
    (card.get('margin') as keyof typeof MARGIN_BOTTOM | null) ?? 'mb-4'
  let style = image.get('style') as MigrationStyle
  if (margin !== 'mb-0') {
    style = style.set('marginBottom', MARGIN_BOTTOM[margin])
  }

  image.update({ imageStyle, style })
}

/** Puts the replacement at the widget's place in its container. */
function replaceWidget(widget: Widget, replacement: Widget) {
  const container = widget.container()

  for (const [name, [type]] of Object.entries(
    container.attributeDefinitions(),
  )) {
    if (type !== 'widgetlist') continue

    const widgets = container.get(name) as Widget[]
    const index = widgets.findIndex((w) => w.id() === widget.id())
    if (index === -1) continue

    container.update({ [name]: widgets.toSpliced(index, 1, replacement) })
    return
  }
}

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

/** Font sizes of the former bi-*x size classes, relative to the parent */
const ICON_FONT_SIZE = {
  'bi-1x': '100%',
  'bi-2x': '150%',
  'bi-3x': '200%',
  'bi-4x': '250%',
  'bi-5x': '300%',
} as const

function migrateIconWidget(widget: Widget) {
  if (!(widget instanceof IconWidget)) return

  const alignment = widget.get('alignment') as string | null
  const size = widget.get('size') as keyof typeof ICON_FONT_SIZE | null
  if (!alignment && !size) return

  // An icon list ignored the alignment of its icons.
  let style = widget.get('style') as MigrationStyle
  if (
    (alignment === 'center' || alignment === 'right') &&
    !(widget.container() instanceof IconContainerWidget)
  ) {
    style = style.set('textAlign', alignment)
  }

  // bi-2x is the icon's default, which needs no explicit style.
  let iconStyle = widget.get('iconStyle') as MigrationStyle
  if (size && size !== 'bi-2x') {
    iconStyle = iconStyle.set('fontSize', ICON_FONT_SIZE[size])
  }

  widget.update({ alignment: null, iconStyle, size: null, style })
}

function migrateImageWidget(widget: Widget, portalRadius: string) {
  if (!(widget instanceof ImageWidget)) return

  const alignment = widget.get('alignment') as string | null
  const height = widget.get('height') as string
  const objectFit = widget.get('objectFit') as string | null
  const roundCorners = widget.get('roundCorners') as boolean
  const width = widget.get('width') as string
  if (!alignment && !height && !objectFit && !roundCorners && !width) return

  let style = widget.get('style') as MigrationStyle
  if (alignment === 'center' || alignment === 'right') {
    style = style.set('textAlign', alignment)
  }

  let imageStyle = widget.get('imageStyle') as MigrationStyle
  if (width) imageStyle = imageStyle.set('width', width)
  if (height) {
    imageStyle = imageStyle.set('height', height)

    // objectFit only had an effect with a height.
    // contain is the default via the object-contain class.
    if (objectFit === 'cover') imageStyle = imageStyle.set('objectFit', 'cover')
  }

  // A radius of 0px is the image's default, which needs no explicit style.
  if (roundCorners && portalRadius !== '0px') {
    imageStyle = imageStyle
      .set('borderTopLeftRadius', portalRadius)
      .set('borderTopRightRadius', portalRadius)
      .set('borderBottomRightRadius', portalRadius)
      .set('borderBottomLeftRadius', portalRadius)
  }

  widget.update({
    alignment: null,
    height: '',
    imageStyle,
    objectFit: null,
    roundCorners: false,
    style,
    width: '',
  })
}

function migrateSectionWidget(widget: Widget) {
  if (!(widget instanceof SectionWidget)) return

  let style = widget.get('style') as MigrationStyle

  // With showPadding, the section had the vertical padding, which is now its
  // default via the py-12 class and needs no explicit style.
  if (!widget.get('showPadding')) {
    style = style.set('paddingTop', '0rem').set('paddingBottom', '0rem')
  }

  let contentStyle = widget.get('contentStyle') as MigrationStyle

  // fixed is the content's default via the container class, which needs no
  // explicit style. The other widths lift its max-width, 100% also its padding.
  const containerWidth = widget.get('containerWidth')
  if (containerWidth === '95-percent') {
    contentStyle = contentStyle.set('maxWidth', '100%')
  } else if (containerWidth === '100-percent') {
    contentStyle = contentStyle
      .set('maxWidth', '100%')
      .set('paddingLeft', '0rem')
      .set('paddingRight', '0rem')
  }

  widget.update({
    containerWidth: null,
    contentStyle,
    // showPadding is no longer rendered, but is not cleared on purpose: A
    // cleared showPadding reads as a section without padding, so running the
    // migration again would set a zero padding on every section. With true, a
    // rerun leaves the section as it is.
    showPadding: true,
    style,
  })
}

function migrateSliderWidget(widget: Widget) {
  if (!(widget instanceof SliderWidget)) return

  const margin = widget.get('margin') as keyof typeof MARGIN_BOTTOM | null
  const minHeight = widget.get('minHeight') as number | null
  if (!margin && minHeight === null) return

  let style = widget.get('style') as MigrationStyle

  // mb-4 is the slider's default, which needs no explicit style.
  if (margin && margin !== 'mb-4') {
    style = style.set('marginBottom', MARGIN_BOTTOM[margin])
  }

  // 400px (also used for 0) is the slider's default, which needs no style.
  if (minHeight && minHeight !== 400) {
    style = style.set('minHeight', `${minHeight}px`)
  }

  widget.update({ margin: null, minHeight: null, style })
}

function migrateSpaceWidget(widget: Widget) {
  if (!(widget instanceof SpaceWidget)) return

  const size = widget.get('size') as number | null
  if (size === null) return

  // 5rem is the default via the h-20 class, which needs no explicit style.
  // A size of 0 also rendered the default.
  let style = widget.get('style') as MigrationStyle
  if (size && size !== 5) style = style.set('height', `${size}rem`)

  widget.update({ size: null, style })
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
