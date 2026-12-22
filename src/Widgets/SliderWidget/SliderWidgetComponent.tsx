import {
  connect,
  ContentTag,
  isInPlaceEditingActive,
  provideComponent,
  WidgetTag,
} from 'scrivito'
import useEmblaCarousel, {
  type UseEmblaCarouselType,
} from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { useEffect, useRef, useState } from 'react'
import { SliderWidget } from './SliderWidgetClass'
import {
  isSlideWidgetInstance,
  type SlideWidgetInstance,
} from '../SlideWidget/SlideWidgetClass'
import { ImageOrVideo, TogglePlayPauseRef } from '../../Components/ImageOrVideo'
import { backgroundClassName } from '../../utils/theme/backgroundClassName'
import { useMotionPreference } from '../../hooks/useMotionPreference'
import './SliderWidget.css'

provideComponent(SliderWidget, ({ widget }) => {
  const motionPreferred = useMotionPreference()
  const autoplay = widget.get('autoplay')
  const intervalMs = Math.round((widget.get('autoplayInterval') ?? 5) * 1000)

  const slides = widget.get('slides').filter(isSlideWidgetInstance)
  // With a single slide, the controls would lead nowhere.
  const showControls =
    slides.length > 1 && (autoplay ? widget.get('controls') : true)

  const jump = !motionPreferred
  const [emblaRef, emblaApi] = useEmblaCarousel(
    // Dragging with the mouse would interfere with in-place editing.
    { loop: true, watchDrag: !isInPlaceEditingActive() },
    autoplay
      ? [
          Autoplay({
            delay: intervalMs,
            jump,
            stopOnInteraction: false,
            stopOnMouseEnter: true,
          }),
        ]
      : [],
  )

  const selectedIndex = useSelectedIndex(emblaApi)
  useActiveSlideHeight(emblaApi)

  const navigate = (scroll: () => void) => {
    scroll()
    emblaApi?.plugins().autoplay?.reset()
  }

  const controlColorClassName =
    backgroundClassName(
      slides[selectedIndex]?.get('backgroundColor') || 'transparent',
    )
      .split(' ')
      .find((className) => className.startsWith('text-on-')) ?? ''

  return (
    <WidgetTag className="slider-widget relative mb-6 min-h-[400px]" withStyle>
      <div
        className="min-h-[inherit] overflow-hidden rounded-[inherit]"
        ref={emblaRef}
      >
        <div className="flex min-h-[inherit] touch-pan-y items-start">
          {slides.map((item, index) => (
            <Slide
              key={item.id()}
              slide={item}
              isActive={index === selectedIndex}
              showControls={showControls}
            />
          ))}
        </div>
      </div>

      {showControls && (
        // Sets the active slide's text color for the controls only, instead of
        // setting it on the WidgetTag. Otherwise, a transparent slide would inherit
        // the active slide's text color (e.g. white) while sliding out and lose the
        // text color of the surrounding section.
        <div className={controlColorClassName}>
          <button
            type="button"
            className="slider-widget-control left-0"
            onClick={() => navigate(() => emblaApi?.scrollPrev(jump))}
          >
            <i className="bi bi-chevron-left bi-2x text-current" aria-hidden />
            <span className="sr-only">Previous</span>
          </button>
          <button
            type="button"
            className="slider-widget-control right-0"
            onClick={() => navigate(() => emblaApi?.scrollNext(jump))}
          >
            <i className="bi bi-chevron-right bi-2x text-current" aria-hidden />
            <span className="sr-only">Next</span>
          </button>

          <div className="slider-widget-indicators">
            {slides.map((item, index) => (
              <button
                key={item.id()}
                type="button"
                aria-label={`Slide ${index + 1}`}
                aria-current={index === selectedIndex}
                className="slider-widget-indicator"
                onClick={() => navigate(() => emblaApi?.scrollTo(index, jump))}
              />
            ))}
          </div>
        </div>
      )}
    </WidgetTag>
  )
})

const Slide = connect(function Slide({
  slide,
  isActive,
  showControls,
}: {
  slide: SlideWidgetInstance
  isActive: boolean
  showControls: boolean
}) {
  const togglePlayPauseRef = useRef<TogglePlayPauseRef>(null)

  return (
    // Clicking the slide toggles its background video, if it has one. Keyboard
    // users can use the play/pause button rendered by ImageOrVideo instead.
    // eslint-disable-next-line jsx-a11y-x/no-static-element-interactions, jsx-a11y-x/click-events-have-key-events
    <div
      // embla only moves inactive slides off-screen, so hide them from
      // assistive technology and keyboard focus, as display: none did.
      inert={!isActive}
      className={`slider-widget-slide ${showControls ? 'has-controls' : ''} ${backgroundClassName(slide.get('backgroundColor') || 'transparent')}`}
      onClick={(e) => togglePlayPauseRef.current?.togglePlayPause(e)}
    >
      <ImageOrVideo
        widget={slide}
        attribute="background"
        togglePlayPauseRef={togglePlayPauseRef}
      />

      <ContentTag content={slide} attribute="content" />
    </div>
  )
})

type EmblaApi = UseEmblaCarouselType[1]

function useSelectedIndex(emblaApi: EmblaApi): number {
  const [selectedIndex, setSelectedIndex] = useState(0)

  useEffect(() => {
    if (!emblaApi) return

    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap())
    onSelect()
    emblaApi.on('select', onSelect).on('reInit', onSelect)

    return () => {
      emblaApi.off('select', onSelect).off('reInit', onSelect)
    }
  }, [emblaApi])

  return selectedIndex
}

/**
 * Sets the height of the slides' container to the active slide's height.
 *
 * Not embla's AutoHeight plugin: In v8 it only remeasures when the slide
 * widths change, so it misses height changes, e.g. by loaded fonts or images.
 * Upstream calls this by design for v8
 * (https://github.com/davidjerleke/embla-carousel/issues/910) and fixed it for
 * v9 (https://github.com/davidjerleke/embla-carousel/discussions/1216).
 */
function useActiveSlideHeight(emblaApi: EmblaApi): void {
  useEffect(() => {
    if (!emblaApi) return

    const container = emblaApi.containerNode()
    const setHeight = () => {
      const slide = emblaApi.slideNodes()[emblaApi.selectedScrollSnap()]
      if (slide) container.style.height = `${slide.offsetHeight}px`
    }

    const observer = new ResizeObserver(setHeight)
    const observeSlides = () => {
      observer.disconnect()
      emblaApi.slideNodes().forEach((slide) => observer.observe(slide))
    }

    observeSlides()
    emblaApi.on('select', setHeight).on('reInit', observeSlides)

    return () => {
      emblaApi.off('select', setHeight).off('reInit', observeSlides)
      observer.disconnect()
    }
  }, [emblaApi])
}
