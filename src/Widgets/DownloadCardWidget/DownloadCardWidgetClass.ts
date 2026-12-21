import { provideWidgetClass } from 'scrivito'

export const DownloadCardWidget = provideWidgetClass('DownloadCardWidget', {
  attributes: {
    details: 'string',
    icon: 'string',
    iconStyle: 'style',
    link: 'link',
    label: 'string',
    style: 'style',
    subtitle: 'string',
    title: 'string',
  },
  extractTextAttributes: ['title', 'subtitle', 'details'],
})
