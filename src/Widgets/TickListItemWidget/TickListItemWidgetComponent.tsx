import { useContext } from 'react'
import { ContentTag, provideComponent, WidgetTag } from 'scrivito'
import { TickListItemWidget } from './TickListItemWidgetClass'
import { TickListIconContext } from '../TickListWidget/TickListWidgetComponent'

provideComponent(TickListItemWidget, ({ widget }) => (
  <WidgetTag tag="li" className="flex items-center">
    <i
      className={`bi mr-2 py-[0.3rem] text-[2em] leading-none ${useContext(TickListIconContext)}`}
      aria-hidden="true"
    />
    <ContentTag content={widget} attribute="statement" tag="span" />
  </WidgetTag>
))
