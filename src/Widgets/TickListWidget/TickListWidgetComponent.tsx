import { createContext } from 'react'
import { ContentTag, provideComponent, Style } from 'scrivito'
import { TickListWidget } from './TickListWidgetClass'

export const TickListIconContext = createContext<{
  icon: string
  iconStyle: Style | null
}>({ icon: '', iconStyle: null })

provideComponent(TickListWidget, ({ widget }) => (
  <TickListIconContext
    value={{
      icon: widget.get('icon') || 'bi-check',
      iconStyle: widget.get('iconStyle'),
    }}
  >
    <ContentTag
      tag="ul"
      role="list" // Safari drops the list semantics of lists without list-style
      className="mb-[0.7rem]"
      content={widget}
      attribute="items"
      withStyle
    />
  </TickListIconContext>
))
