import { provideComponent, WidgetTag } from 'scrivito'
import { IconComponent } from '../../Components/Icon'
import { IconWidget } from './IconWidgetClass'

provideComponent(IconWidget, ({ widget }) => (
  <WidgetTag withStyle>
    <IconComponent
      icon={widget.get('icon')}
      size={null}
      className="text-[1.5em] leading-none"
      link={widget.get('link')}
      withStyle={widget.get('iconStyle')}
    />
  </WidgetTag>
))
