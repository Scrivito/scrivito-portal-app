import { provideEditingConfig, Widget } from 'scrivito'
import { IconWidget } from './IconWidgetClass'
import Thumbnail from './thumbnail.svg'
import { ScrivitoBootstrapIconPicker } from '@justrelate/icon-picker'

provideEditingConfig(IconWidget, {
  title: 'Icon',
  thumbnail: Thumbnail,
  attributes: {
    iconStyle: { kind: 'inline', title: 'Icon' },
    link: {
      title: 'Link (optional)',
      description: 'The link where this icon should lead.',
    },
    style: { title: 'Container' },
  },
  properties: [
    [
      'icon',
      {
        component: ({ widget }: { widget: Widget }) => (
          <ScrivitoBootstrapIconPicker
            attribute="icon"
            defaultValue="box"
            widget={widget}
          />
        ),
      },
    ],
    'link',
  ],
  initialContent: {
    icon: 'bi-box',
  },
})
