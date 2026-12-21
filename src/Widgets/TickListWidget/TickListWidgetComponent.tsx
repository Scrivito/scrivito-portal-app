import { createContext } from 'react'
import { ContentTag, provideComponent } from 'scrivito'
import { TickListWidget } from './TickListWidgetClass'

export const TickListIconContext = createContext('')

provideComponent(TickListWidget, ({ widget }) => (
  <TickListIconContext value={widget.get('icon') || 'bi-check'}>
    <ContentTag
      tag="ul"
      className="mb-[0.7rem]"
      content={widget}
      attribute="items"
    />
  </TickListIconContext>
))
