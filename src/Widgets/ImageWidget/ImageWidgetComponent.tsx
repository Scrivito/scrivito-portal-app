import {
  provideComponent,
  ImageTag,
  isInPlaceEditingActive,
  LinkTag,
  connect,
  Link,
  WidgetTag,
} from 'scrivito'
import { ImageWidget } from './ImageWidgetClass'
import { alternativeTextForObj } from '../../utils/alternativeTextForObj'

provideComponent(ImageWidget, ({ widget }) => {
  // `inline-block` undoes Tailwind Preflight's `img { display: block }`
  // so the style's `textAlign` on the WidgetTag aligns the image.
  const classNames = ['inline-block']
  if (widget.get('roundCorners')) classNames.push('rounded-portal')

  return (
    <WidgetTag withStyle>
      <LinkWrapper link={widget.get('link')}>
        <ImageTag
          alt={
            widget.get('alternativeText') ||
            alternativeTextForObj(widget.get('image'))
          }
          className={classNames.join(' ')}
          attribute="image"
          content={widget}
          withStyle={widget.get('imageStyle')}
        />
      </LinkWrapper>
    </WidgetTag>
  )
})

const LinkWrapper = connect(function LinkWrapper({
  link,
  children,
}: {
  link: Link | null
  children: React.ReactNode
}) {
  if (isInPlaceEditingActive()) return children
  if (!link) return children

  return <LinkTag to={link}>{children}</LinkTag>
})
