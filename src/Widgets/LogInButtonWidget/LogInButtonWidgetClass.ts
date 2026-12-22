import { provideWidgetClass } from 'scrivito'

export const LogInButtonWidget = provideWidgetClass('LogInButtonWidget', {
  attributes: {
    title: 'string',
    alignment: ['enum', { values: ['left', 'center', 'right', 'block'] }], // TODO: Remove after v7 migration
    buttonColor: [
      'enum',
      {
        values: [
          'btn-primary',
          'btn-secondary',
          'btn-outline-primary',
          'btn-outline-secondary',
        ],
      },
    ],
    buttonSize: ['enum', { values: ['small', 'medium', 'large'] }], // TODO: Remove after v7 migration
    buttonStyle: 'style',
    style: 'style',
  },
})
