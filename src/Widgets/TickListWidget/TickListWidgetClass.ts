import { provideWidgetClass } from 'scrivito'

export const TickListWidget = provideWidgetClass('TickListWidget', {
  attributes: {
    icon: 'string',
    iconStyle: 'style',
    items: ['widgetlist', { only: 'TickListItemWidget' }],
    style: 'style',
  },
  extractTextAttributes: ['items'],
})
