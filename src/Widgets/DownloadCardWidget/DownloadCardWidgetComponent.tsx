import {
  provideComponent,
  WidgetTag,
  LinkTag,
  ContentTag,
  isInPlaceEditingActive,
  styleTagProps,
} from 'scrivito'
import { DownloadCardWidget } from './DownloadCardWidgetClass'
import { backgroundClassName } from '../../utils/theme/backgroundClassName'

provideComponent(DownloadCardWidget, ({ widget }) => {
  return (
    <WidgetTag>
      <ContentTag
        content={widget}
        attribute="label"
        className="text-[0.65rem] font-bold uppercase"
      />
      <div
        className={`card mb-6 ${backgroundClassName('white')}`}
        {...styleTagProps(widget)}
      >
        <LinkTag to={widget.get('link')} draggable={!isInPlaceEditingActive()}>
          <div className="card-body p-2">
            <div className="flex">
              <div className="px-2">
                <div className="flex h-full">
                  <i
                    className={`bi ${
                      widget.get('icon') || 'bi-filetype-pdf'
                    } m-auto text-[2.5em] leading-none text-inherit`}
                    aria-hidden="true"
                    {...styleTagProps(widget.get('iconStyle'))}
                  ></i>
                </div>
              </div>
              <div className="grow">
                <ContentTag
                  content={widget}
                  attribute="title"
                  className="h6 text-[1em] text-inherit"
                />
                <ContentTag
                  content={widget}
                  attribute="subtitle"
                  className="text-[0.75em] font-bold uppercase"
                />
                <ContentTag
                  content={widget}
                  attribute="details"
                  className="text-[0.65em] font-bold uppercase"
                />
              </div>
            </div>
          </div>
        </LinkTag>
      </div>
    </WidgetTag>
  )
})
