import {
  ensureUserIsLoggedIn,
  isEditorLoggedIn,
  isInPlaceEditingActive,
  isUserLoggedIn,
  provideComponent,
  styleTagProps,
  WidgetTag,
} from 'scrivito'
import { LogInButtonWidget } from './LogInButtonWidgetClass'
import { buttonColorClassName } from '../../utils/theme/buttonColorClassName'

provideComponent(LogInButtonWidget, ({ widget }) => {
  if (isUserLoggedIn() && !isEditorLoggedIn()) return null
  const title = widget.get('title')

  const buttonColor = widget.get('buttonColor') || 'btn-primary'

  return (
    <WidgetTag withStyle>
      <button
        className={`btn-portal ${buttonColorClassName(buttonColor)}`}
        {...styleTagProps(widget.get('buttonStyle'))}
        onClick={() => ensureUserIsLoggedIn()}
      >
        {!title && isInPlaceEditingActive()
          ? 'Provide the button title in the widget properties.'
          : title}
      </button>
    </WidgetTag>
  )
})
