import {
  type ComponentType,
  type HTMLAttributes,
  type Ref,
  useContext,
} from 'react';

import { importFrom } from 'scrivito_sdk/import_from';
import { WidgetTagContext } from 'scrivito_sdk/react/components/content_tag/widget_content';
import {
  StylePropValue,
  mergeStyleCssProperties,
  resolveStyleProp,
} from 'scrivito_sdk/react/style_tag_props';
import { connect } from 'scrivito_sdk/react_connect';
import { wrapInAppClass } from 'scrivito_sdk/realm';

type WidgetTagProps = HTMLAttributes<HTMLElement> & {
  tag?: string;
  withStyle?: StylePropValue;
  ref?: Ref<Element>;
};

/** @public */
export const WidgetTag: ComponentType<WidgetTagProps> = connect(
  function WidgetTag(props) {
    const { tag: Tag = 'div', withStyle, ...otherProps } = props;
    const { widget } = useContext(WidgetTagContext);

    const styleTagProps = resolveStyleProp(
      withStyle,
      widget && wrapInAppClass(widget),
      'Scrivito.WidgetTag',
    );

    const tagProps = {
      ...otherProps,
      ...styleTagProps,
      style: mergeStyleCssProperties(otherProps.style, styleTagProps?.style),
    };

    const WidgetTagWithEditing = importFrom(
      'reactEditing',
      'WidgetTagWithEditing',
    );

    if (!WidgetTagWithEditing) return <Tag {...tagProps} />;

    return <WidgetTagWithEditing tag={Tag} {...tagProps} />;
  },
);
