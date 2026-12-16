import { provideComponent, WidgetTag } from 'scrivito'
import { SpaceWidget } from './SpaceWidgetClass'

provideComponent(SpaceWidget, () => <WidgetTag className="h-20" withStyle />)
