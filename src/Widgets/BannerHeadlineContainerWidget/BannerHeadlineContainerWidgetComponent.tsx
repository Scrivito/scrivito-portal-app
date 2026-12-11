import { provideComponent, WidgetTag, ContentTag } from 'scrivito'
import { BannerHeadlineContainerWidget } from './BannerHeadlineContainerWidgetClass'

provideComponent(BannerHeadlineContainerWidget, ({ widget }) => {
  return (
    <WidgetTag className="flex h-full items-center text-left">
      <ContentTag content={widget} attribute="headlines" />
    </WidgetTag>
  )
})
