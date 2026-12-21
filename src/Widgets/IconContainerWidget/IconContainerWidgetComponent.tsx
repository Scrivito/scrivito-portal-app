import { provideComponent, styleTagProps, WidgetTag } from 'scrivito'
import { IconComponent } from '../../Components/Icon'
import { InPlaceEditingPlaceholder } from '../../Components/InPlaceEditingPlaceholder'
import { isIconWidget } from '../IconWidget/IconWidgetClass'
import { IconContainerWidget } from './IconContainerWidgetClass'

provideComponent(IconContainerWidget, ({ widget }) => {
  const iconList = widget.get('iconList').filter(isIconWidget)

  if (!iconList.length) {
    return (
      <InPlaceEditingPlaceholder center>
        Select icons in the widget properties.
      </InPlaceEditingPlaceholder>
    )
  }

  return (
    <WidgetTag tag="ul" withStyle>
      {iconList.map((iconListItem) => (
        // The list renders its IconWidgets itself, without their WidgetTag.
        <li
          className="inline-block px-2 not-last:mr-2"
          key={iconListItem.id()}
          {...styleTagProps(iconListItem)}
        >
          <IconComponent
            icon={iconListItem.get('icon')}
            size={null}
            className="text-[1.5em] leading-none"
            link={iconListItem.get('link')}
            withStyle={iconListItem.get('iconStyle')}
          />
        </li>
      ))}
    </WidgetTag>
  )
})
