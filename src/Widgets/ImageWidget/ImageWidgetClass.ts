import { provideWidgetClass } from 'scrivito'

export const ImageWidget = provideWidgetClass('ImageWidget', {
  attributes: {
    alignment: ['enum', { values: ['left', 'center', 'right'] }], // TODO: Remove after v7 migration
    alternativeText: 'string',
    height: 'string', // TODO: Remove after v7 migration
    image: ['reference', { only: 'Image' }],
    imageStyle: 'style',
    link: 'link',
    objectFit: ['enum', { values: ['cover', 'contain'] }], // TODO: Remove after v7 migration
    roundCorners: 'boolean', // TODO: Remove after v7 migration
    style: 'style',
    width: 'string', // TODO: Remove after v7 migration
  },
})

export type ImageWidgetInstance = InstanceType<typeof ImageWidget>
