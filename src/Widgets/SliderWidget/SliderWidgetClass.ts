import { provideWidgetClass } from 'scrivito'

export const SliderWidget = provideWidgetClass('SliderWidget', {
  attributes: {
    autoplay: 'boolean',
    autoplayInterval: 'float',
    controls: 'boolean',
    margin: [
      'enum',
      { values: ['mb-0', 'mb-1', 'mb-2', 'mb-3', 'mb-4', 'mb-5'] },
    ], // TODO: Remove after v7 migration
    minHeight: 'integer', // TODO: Remove after v7 migration
    slides: ['widgetlist', { only: 'SlideWidget' }],
    style: 'style',
  },
  extractTextAttributes: ['slides'],
})
