import { provideWidgetClass } from 'scrivito'

export const CardWidget = provideWidgetClass('CardWidget', {
  attributes: {
    backgroundAnimateOnHover: 'boolean',
    backgroundColor: [
      'enum',
      {
        values: [
          'white',
          'primary',
          'secondary',
          'light-grey',
          'middle-grey',
          'dark-grey',
          'transparent',
          'success',
          'info',
          'warning',
          'danger',
        ],
      },
    ],
    backgroundImage: ['reference', { only: ['Image', 'Video'] }],
    cardBody: 'widgetlist', // TODO: Remove after v7 migration
    cardExtended: 'boolean', // TODO: Remove after v7 migration
    cardFooter: 'widgetlist', // TODO: Remove after v7 migration
    content: 'widgetlist',
    contentStyle: 'style',
    footer: 'widgetlist',
    image: ['reference', { only: ['Image'] }],
    linkTo: 'link',
    margin: [
      'enum',
      { values: ['mb-0', 'mb-1', 'mb-2', 'mb-3', 'mb-4', 'mb-5'] },
    ], // TODO: Remove after v7 migration
    padding: ['enum', { values: ['p-0', 'p-1', 'p-2', 'p-3', 'p-4', 'p-5'] }], // TODO: Remove after v7 migration
    showFooter: 'boolean',
    style: 'style',
  },
  extractTextAttributes: ['content', 'footer'],
})
