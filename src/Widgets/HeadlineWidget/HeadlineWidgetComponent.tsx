import { provideComponent, ContentTag } from 'scrivito'
import { HeadlineWidget } from './HeadlineWidgetClass'
import { slugify } from '@justrelate/slugify'

provideComponent(HeadlineWidget, ({ widget }) => {
  const classNames: string[] = ['mb-2']

  const style = widget.get('style') || 'h2'
  if (style === 'label-headline') {
    classNames.push('font-bold', 'text-[0.65rem]')
  } else if (style === 'label-subtitle') {
    classNames.push('text-xs', 'leading-[1.75]')
  } else {
    classNames.push(style)
  }

  return (
    <ContentTag
      content={widget}
      attribute="headline"
      className={classNames.join(' ')}
      tag={tag(widget.get('level'), style)}
      id={slugify(widget.get('headline'))}
      withStyle={widget.get('headlineStyle')}
    />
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
  if (style === 'label-headline') return 'div'
  if (style === 'label-subtitle') return 'div'

  return style
}
