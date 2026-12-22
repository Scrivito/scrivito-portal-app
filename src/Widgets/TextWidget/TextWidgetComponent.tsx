import { provideComponent, ContentTag } from 'scrivito'
import { TextWidget } from './TextWidgetClass'

provideComponent(TextWidget, ({ widget }) => (
  <ContentTag
    attribute="text"
    content={widget}
    tag="div"
    className="mb-4 flow-root [&_[contenteditable]>:last-child]:mb-0 [&>:last-child]:mb-0"
    withStyle
  />
))
