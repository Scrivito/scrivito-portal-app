import { provideWidgetClass } from 'scrivito'

export const IconWidget = provideWidgetClass('IconWidget', {
  attributes: {
    icon: 'string',
    iconStyle: 'style',
    size: ['enum', { values: ['bi-1x', 'bi-2x', 'bi-3x', 'bi-4x', 'bi-5x'] }], // TODO: Remove after v7 migration
    alignment: ['enum', { values: ['left', 'center', 'right'] }], // TODO: Remove after v7 migration
    link: 'link',
    style: 'style',
  },
})

export type IconWidgetInstance = InstanceType<typeof IconWidget>

export function isIconWidget(item: unknown): item is IconWidgetInstance {
  return item instanceof IconWidget
}
