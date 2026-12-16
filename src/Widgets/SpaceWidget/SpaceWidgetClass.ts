import { provideWidgetClass } from 'scrivito'

export const SpaceWidget = provideWidgetClass('SpaceWidget', {
  attributes: {
    size: 'float', // TODO: Remove after v7 migration
    style: 'style',
  },
})
