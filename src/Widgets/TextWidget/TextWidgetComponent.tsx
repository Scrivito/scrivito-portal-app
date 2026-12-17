import { provideComponent, ContentTag } from 'scrivito'
import { TextWidget } from './TextWidgetClass'
import './TextWidget.css'

provideComponent(TextWidget, ({ widget }) => (
  <ContentTag
    attribute="text"
    content={widget}
    tag="div"
    className="text-widget"
    withStyle
  />
))
