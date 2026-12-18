import { ContentTag, currentPage, provideComponent } from 'scrivito'
import { PageTitleWidget } from './PageTitleWidgetClass'
import { backgroundClassName } from '../../utils/theme/backgroundClassName'

provideComponent(PageTitleWidget, ({ widget }) => {
  const backgroundColor = widget.get('backgroundColor') || 'primary'

  return (
    <div className="text-left">
      <h1 className="h3 m-0 leading-[calc(1.2em+26px)]">
        <ContentTag
          content={currentPage()}
          attribute="title"
          tag="span"
          className={`box-decoration-clone px-[15px] py-[10px] ${backgroundClassName(backgroundColor)}`}
          withStyle={widget.get('style')}
        />
      </h1>
    </div>
  )
})
