import { configureErrorReporting } from './configureErrorReporting'
import { configureEtracker } from './configureEtracker'
import { configurePisaSalesQuestionnaireWidgets } from './configurePisaSalesQuestionnaireWidgets'
import { configureHistory } from './history'
import { configureObjClassForContentType } from './objClassForContentType'
import { configureScrivito } from './scrivito'
import { configureScrivitoContentBrowser } from './scrivitoContentBrowser'
import { configureWindowMigrateV6toV7 } from './windowMigrateV6toV7'
import { configureWindowScrivito } from './windowScrivito'

export function configure() {
  configureScrivito()

  configureObjClassForContentType()
  configureScrivitoContentBrowser()
  configureHistory()
  configureErrorReporting()
  configureWindowScrivito()
  configureWindowMigrateV6toV7()
  configurePisaSalesQuestionnaireWidgets()
  configureEtracker()
}
