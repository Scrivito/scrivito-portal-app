import { provideComponent, WidgetTag } from 'scrivito'
import { DividerWidget } from './DividerWidgetClass'

provideComponent(DividerWidget, () => (
  <WidgetTag className="border-t border-neutral-200" withStyle />
))
