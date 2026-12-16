import { provideEditingConfig } from 'scrivito'
import { SpaceWidget } from './SpaceWidgetClass'
import Thumbnail from './thumbnail.svg'

provideEditingConfig(SpaceWidget, {
  title: 'Space',
  thumbnail: Thumbnail,
})
