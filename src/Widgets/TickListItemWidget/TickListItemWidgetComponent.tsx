import { useContext } from 'react'
import {
  ContentTag,
  provideComponent,
  styleTagProps,
  WidgetTag,
} from 'scrivito'
import { TickListItemWidget } from './TickListItemWidgetClass'
import { TickListIconContext } from '../TickListWidget/TickListWidgetComponent'

provideComponent(TickListItemWidget, ({ widget }) => {
  const { icon, iconStyle } = useContext(TickListIconContext)

  return (
    <WidgetTag tag="li" className="flex items-center">
      <i
        className={`bi mr-2 py-[0.3rem] text-[2em] leading-none ${icon}`}
        aria-hidden="true"
        {...styleTagProps(iconStyle)}
      />
      <ContentTag content={widget} attribute="statement" tag="span" />
    </WidgetTag>
  )
})
