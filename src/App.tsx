import { connect, currentLanguage, CurrentPage } from 'scrivito'

import { CurrentPageMetadata } from './Components/CurrentPageMetadata'
import { ErrorBoundary } from './Components/ErrorBoundary'
import { Favicon } from './Components/Favicon'
import { NotFoundErrorPage } from './Components/NotFoundErrorPage'
import { Toasts } from './Components/Toasts'
import { DesignAdjustments } from './Components/DesignAdjustments'
import { SinglePageSite } from './Components/SinglePageSite'

export function App({
  appWrapperRef,
}: {
  appWrapperRef?: React.RefCallback<HTMLElement>
}) {
  return (
    <ErrorBoundary>
      <div ref={appWrapperRef} id="app-wrapper">
        <Favicon />
        <SkipToContent />
        <DesignAdjustments>
          <SinglePageSite>
            <CurrentPage />
            <NotFoundErrorPage />
            <CurrentPageMetadata />
          </SinglePageSite>
        </DesignAdjustments>
        <Toasts />
      </div>
    </ErrorBoundary>
  )
}

const SkipToContent = connect(function SkipToContent() {
  return (
    <div className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:top-0 focus-within:z-10 focus-within:w-full focus-within:bg-white/85 focus-within:shadow-[0_0_60px_rgba(255,255,255,0.95)] focus-within:transition-all focus-within:duration-300 focus-within:ease-in-out">
      <div className="container my-6">
        <a href="#main" className="btn-portal btn-portal-primary">
          {localizeSkipToContent()}
        </a>
      </div>
    </div>
  )
})

function localizeSkipToContent(): string {
  switch (currentLanguage()) {
    case 'de':
      return 'Zum Inhalt springen'
    case 'fr':
      return 'Aller au contenu'
    case 'pl':
      return 'Przejdź do treści'
    default:
      return 'Skip to content'
  }
}
