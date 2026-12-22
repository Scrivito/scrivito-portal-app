import {
  isInPlaceEditingActive,
  LinkTag,
  provideComponent,
  styleTagProps,
  WidgetTag,
} from 'scrivito'
import { ButtonWidget } from './ButtonWidgetClass'
import { ensureString } from '../../utils/ensureString'
import { buttonColorClassName } from '../../utils/theme/buttonColorClassName'

provideComponent(ButtonWidget, ({ widget }) => {
  const target = widget.get('target')
  const title = ensureString(target?.title())

  const buttonColor = widget.get('buttonColor') || 'btn-primary'

  return (
    <WidgetTag withStyle>
      <LinkTag
        to={target}
        className={`btn-portal ${buttonColorClassName(buttonColor)}`}
        {...styleTagProps(widget.get('buttonStyle'))}
      >
        {!title && isInPlaceEditingActive()
          ? 'Provide the button link and text in the widget properties.'
          : title}
      </LinkTag>
    </WidgetTag>
  )
})
