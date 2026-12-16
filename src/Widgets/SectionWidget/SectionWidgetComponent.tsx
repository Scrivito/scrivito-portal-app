import { provideComponent, ContentTag, WidgetTag } from 'scrivito'
import { SectionWidget } from './SectionWidgetClass'
import { ImageOrVideo, TogglePlayPauseRef } from '../../Components/ImageOrVideo'
import { useRef } from 'react'
import { backgroundClassName } from '../../utils/theme/backgroundClassName'

provideComponent(SectionWidget, ({ widget }) => {
  const sectionClassNames = ['flow-root', 'py-12']
  const togglePlayPauseRef = useRef<TogglePlayPauseRef>(null)

  const backgroundColor = widget.get('backgroundColor') || 'transparent'
  sectionClassNames.push(backgroundClassName(backgroundColor))

  return (
    <WidgetTag
      tag="section"
      className={sectionClassNames.join(' ')}
      withStyle
      onClick={(e) => togglePlayPauseRef.current?.togglePlayPause(e)}
    >
      <ImageOrVideo
        widget={widget}
        attribute="backgroundImage"
        className={
          widget.get('backgroundAnimateOnHover') ? 'img-zoom' : undefined
        }
        togglePlayPauseRef={togglePlayPauseRef}
      />
      <ContentTag
        tag="div"
        content={widget}
        className="container flow-root"
        attribute="content"
        withStyle={widget.get('contentStyle')}
      />
    </WidgetTag>
  )
})
