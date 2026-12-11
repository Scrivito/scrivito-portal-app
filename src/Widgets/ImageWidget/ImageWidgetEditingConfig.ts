import { Obj, provideEditingConfig } from 'scrivito'
import { ImageWidget } from './ImageWidgetClass'
import Thumbnail from './thumbnail.svg'

provideEditingConfig(ImageWidget, {
  title: 'Image',
  thumbnail: Thumbnail,
  attributes: {
    alternativeText: {
      title: 'Alternative text (optional)',
      description:
        'Text that helps visually impaired users understand the purpose or function of the image.' +
        ' If empty, the alternative text of the image is used.',
    },
    attributeName: {
      title: 'Data item attribute name',
    },
    imageFromDataItem: {
      title: 'Show image from data item?',
    },
    imageStyle: { kind: 'replaced' },
    link: {
      title: 'Link (optional)',
      description: 'The page to open after clicking the image.',
    },
    roundCorners: {
      title: 'Round corners?',
    },
  },
  properties: (widget) => [
    'alternativeText',
    'link',
    [
      'roundCorners',
      {
        enabled: siteHasBorderRadius(widget.obj()),
      },
    ],
  ],
})

function siteHasBorderRadius(obj: Obj): boolean {
  return (obj.ancestors()[0] || obj).get('siteBorderRadius') !== '0px'
}
