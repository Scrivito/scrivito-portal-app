import { provideEditingConfig } from 'scrivito'
import { CheckoutButtonWidget } from './CheckoutButtonWidgetClass'
import Thumbnail from './thumbnail.svg'

provideEditingConfig(CheckoutButtonWidget, {
  title: 'Checkout Button',
  attributes: {
    buttonText: { title: 'Button text' },
    successMessage: { title: 'Success Message' },
    buttonColor: {
      title: 'Background color',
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
  thumbnail: Thumbnail,
  properties: ['buttonText', 'successMessage', 'buttonColor'],
  initialContent: {
    buttonColor: 'btn-primary',
    buttonText: 'Request quote',
    successMessage:
      "Quote sent! Thank you for your interest. We'll get back to you soon.",
  },
})
