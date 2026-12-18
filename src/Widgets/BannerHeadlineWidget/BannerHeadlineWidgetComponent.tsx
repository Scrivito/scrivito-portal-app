import { ContentTag, provideComponent, WidgetTag } from 'scrivito'
import { BannerHeadlineWidget } from './BannerHeadlineWidgetClass'
import { backgroundClassName } from '../../utils/theme/backgroundClassName'

provideComponent(BannerHeadlineWidget, ({ widget }) => {
  const style = widget.get('style') || 'h2'

  const backgroundColor = widget.get('backgroundColor') || 'white'

  return (
    <WidgetTag
      tag={tag(widget.get('level'), style)}
      className={`${style} m-0 leading-[calc(1.2em+26px)]`}
    >
      <ContentTag
        content={widget}
        attribute="headline"
        tag="span"
        className={`box-decoration-clone px-[15px] py-[10px] ${backgroundClassName(backgroundColor)}`}
        withStyle={widget.get('headlineStyle')}
      />
    </WidgetTag>
  )
})

function tag(level: string | null, style: string): string {
  if (level) return level

  if (style === 'display-1') return 'h1'
  if (style === 'display-2') return 'h2'
  if (style === 'display-3') return 'h3'
  if (style === 'display-4') return 'h4'
  if (style === 'display-5') return 'h5'
  if (style === 'display-6') return 'h6'

  return style
}
