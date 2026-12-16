import {
  provideComponent,
  WidgetTag,
  InPlaceEditingOff,
  ImageTag,
  ContentTag,
  connect,
  Link,
  LinkTag,
  isInPlaceEditingActive,
  Style,
  styleTagProps,
} from 'scrivito'
import { CardWidget } from './CardWidgetClass'
import { alternativeTextForObj } from '../../utils/alternativeTextForObj'
import { backgroundClassName } from '../../utils/theme/backgroundClassName'
import { ImageOrVideo, TogglePlayPauseRef } from '../../Components/ImageOrVideo'
import { useRef } from 'react'

provideComponent(CardWidget, ({ widget }) => {
  const togglePlayPauseRef = useRef<TogglePlayPauseRef>(null)

  const image = widget.get('image')

  const cardClassNames = ['card', 'mb-6']

  const backgroundColor = widget.get('backgroundColor') || 'white'
  cardClassNames.push(backgroundClassName(backgroundColor))
  if (backgroundColor === 'transparent') cardClassNames.push('shadow-none')

  return (
    <WidgetTag
      className={cardClassNames.join(' ')}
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

      {image && (
        <LinkOrNotTag link={widget.get('linkTo')}>
          <InPlaceEditingOff>
            <ImageTag
              content={widget}
              attribute="image"
              className="h-[200px] w-full object-cover object-center"
              alt={alternativeTextForObj(widget.get('image'))}
            />
          </InPlaceEditingOff>
        </LinkOrNotTag>
      )}

      <LinkOrNotTag
        link={widget.get('linkTo')}
        className="card-body p-6"
        withStyle={widget.get('cardBodyStyle')}
      >
        <ContentTag content={widget} attribute="cardBody" />
      </LinkOrNotTag>

      {widget.get('showFooter') && (
        <LinkOrNotTag link={widget.get('linkTo')} className="card-footer">
          <ContentTag content={widget} attribute="cardFooter" />
        </LinkOrNotTag>
      )}
    </WidgetTag>
  )
})

const LinkOrNotTag = connect(
  ({
    children,
    className,
    link,
    withStyle,
  }: {
    children: React.ReactNode
    className?: string
    link: Link | null
    withStyle?: Style
  }) => {
    if (!link) {
      return (
        <div className={className} {...styleTagProps(withStyle)}>
          {children}
        </div>
      )
    }

    return (
      <LinkTag
        to={link}
        className={className}
        {...styleTagProps(withStyle)}
        draggable={!isInPlaceEditingActive()} // Workaround for https://bugzilla.mozilla.org/show_bug.cgi?id=1177704
      >
        {children}
      </LinkTag>
    )
  },
)
