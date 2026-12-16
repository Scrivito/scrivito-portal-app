import { provideWidgetClass } from 'scrivito'

export const SectionWidget = provideWidgetClass('SectionWidget', {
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
    containerWidth: [
      'enum',
      { values: ['fixed', '95-percent', '100-percent'] },
    ], // TODO: Remove after v7 migration
    content: 'widgetlist',
    contentStyle: 'style',
    showPadding: 'boolean', // TODO: Remove after v7 migration
    style: 'style',
  },
  extractTextAttributes: ['content'],
})

export type SectionWidgetInstance = InstanceType<typeof SectionWidget>
