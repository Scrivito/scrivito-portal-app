import { provideWidgetClass } from 'scrivito'

export const TextWidget = provideWidgetClass('TextWidget', {
  attributes: {
    alignment: ['enum', { values: ['left', 'center', 'right'] }], // TODO: Remove after v7 migration
    style: 'style',
    text: 'html',
  },
  extractTextAttributes: ['text'],
})
