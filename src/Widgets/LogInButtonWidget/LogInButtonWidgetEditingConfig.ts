import { provideEditingConfig } from 'scrivito'
import { LogInButtonWidget } from './LogInButtonWidgetClass'
import Thumbnail from './thumbnail.svg'

provideEditingConfig(LogInButtonWidget, {
  title: 'Login Button',
  thumbnail: Thumbnail,
  attributes: {
    buttonColor: {
      title: 'Button color',
      description: 'Default: Primary color',
      values: [
        { value: 'btn-primary', title: 'Primary color' },
        { value: 'btn-secondary', title: 'Secondary color' },
        { value: 'btn-outline-primary', title: 'Primary outline color' },
        { value: 'btn-outline-secondary', title: 'Secondary outline color' },
      ],
    },
    buttonStyle: { title: 'Button' },
    style: { title: 'Container' },
  },
  properties: ['title', 'buttonColor'],
  initialContent: {
    buttonColor: 'btn-primary',
    title: 'Log in',
  },
})
