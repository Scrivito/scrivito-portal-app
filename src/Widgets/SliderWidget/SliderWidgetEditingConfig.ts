import { provideEditingConfig } from 'scrivito'
import { SliderWidget } from './SliderWidgetClass'
import { SlideWidget } from '../SlideWidget/SlideWidgetClass'
import thumbnail from './thumbnail.svg'

provideEditingConfig(SliderWidget, {
  title: 'Slider',
  thumbnail,
  attributes: {
    autoplay: {
      title: 'Autoplay?',
      description: 'Default: No',
    },
    autoplayInterval: {
      title: 'Time between slides (in seconds)',
      description: 'Default: 5 seconds',
    },
    controls: {
      title: 'Show controls?',
      description: 'Shows arrows and indicators. Default: Yes',
    },
    slides: {
      title: 'Slides',
    },
  },
  properties: ['slides'],
  propertiesGroups: (widget) => [
    {
      title: 'Autoplay',
      key: 'autoplay-group',
      properties: [
        'autoplay',
        ['autoplayInterval', { enabled: widget.get('autoplay') }],
        ['controls', { enabled: widget.get('autoplay') }],
      ],
    },
  ],
  initialContent: {
    autoplayInterval: 5,
    controls: true,
    slides: [new SlideWidget({}), new SlideWidget({})],
  },
  validations: [
    [
      'slides',

      (slides) => {
        if (Array.isArray(slides) && slides.length < 2) {
          return {
            message: 'The slider should have at least two slides.',
            severity: 'warning',
          }
        }
      },
    ],
  ],
})
