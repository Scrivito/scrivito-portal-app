import kebabCase from 'lodash-es/kebabCase';
import { CSSProperties } from 'react';

import {
  isComparisonActive,
  isInPlaceEditingActive,
} from 'scrivito_sdk/app_support/editing_context';
import { ArgumentError, throwNextTick } from 'scrivito_sdk/common';
import {
  STYLE_BREAKPOINTS,
  STYLE_PROPERTY_NAMES,
  Style,
  StyleBreakpoint,
} from 'scrivito_sdk/models';
import { Obj, Schema, Widget, unwrapAppClass } from 'scrivito_sdk/realm';

const STYLE_ATTRIBUTE_NAME = 'style';

const TOKEN_SUFFIXES: Record<StyleBreakpoint, string> = {
  desktop: '',
  tablet: '@t',
  mobile: '@m',
};

const CUSTOM_PROPERTY_SUFFIXES: Record<StyleBreakpoint, string> = {
  desktop: '',
  tablet: '-t',
  mobile: '-m',
};

interface StyleTagProps {
  'data-scrivito-style'?: string;
  style?: CSSProperties;
}

export type StylePropValue = Style | boolean | null;

/** @public */
export function styleTagProps(
  styleOrContent: Style | Obj | Widget | null | undefined,
  style?: CSSProperties,
): StyleTagProps {
  const props = styleTagPropsOf(styleValueOf(styleOrContent));
  const mergedStyle = mergeStyleCssProperties(style, props.style);

  return mergedStyle ? { ...props, style: mergedStyle } : props;
}

export function resolveStyleProp(
  withStyle: StylePropValue | undefined,
  content: Obj | Widget | null | undefined,
  componentName: string,
): StyleTagProps | undefined {
  if (!withStyle) return undefined;
  if (withStyle !== true) return styleTagPropsOf(withStyle);

  const ownStyle = content && styleAttributeOf(content);

  if (!ownStyle) {
    throwNextTick(
      new ArgumentError(
        `Component "${componentName}" received prop "withStyle" with value "true", ` +
          `but there is no attribute "${STYLE_ATTRIBUTE_NAME}" of type "style" to read.`,
      ),
    );

    return undefined;
  }

  return styleTagPropsOf(ownStyle);
}

export function mergeStyleCssProperties(
  cssProperties: CSSProperties | undefined,
  styleCssProperties: CSSProperties | undefined,
): CSSProperties | undefined {
  if (!styleCssProperties) return cssProperties;
  if (!cssProperties) return styleCssProperties;

  return { ...cssProperties, ...styleCssProperties };
}

function styleValueOf(styleOrContent: Style | Obj | Widget | null | undefined) {
  if (!styleOrContent) return undefined;
  if (styleOrContent instanceof Style) return styleOrContent;

  const style = styleAttributeOf(styleOrContent);

  if (!style) {
    throwNextTick(
      new ArgumentError(
        `"${unwrapAppClass(styleOrContent).objClass()}" has no attribute ` +
          `"${STYLE_ATTRIBUTE_NAME}" of type "style". Pass a style value instead.`,
      ),
    );
  }

  return style;
}

function styleAttributeOf(content: Obj | Widget) {
  const typeInfo = Schema.forInstance(content)?.attribute(STYLE_ATTRIBUTE_NAME);

  if (typeInfo?.[0] !== 'style') return undefined;

  return unwrapAppClass(content).get(STYLE_ATTRIBUTE_NAME, ['style']);
}

function styleTagPropsOf(style: Style | undefined): StyleTagProps {
  const tokens: string[] = [];
  const cssProperties: Record<string, string> = {};

  STYLE_BREAKPOINTS.forEach((breakpoint) => {
    STYLE_PROPERTY_NAMES.forEach((name) => {
      const value = style?.get(name, breakpoint);
      if (value === undefined) return;

      if (name === 'hidden') {
        if (value === 'true') {
          tokens.push(`${hiddenToken()}${TOKEN_SUFFIXES[breakpoint]}`);
        }

        return;
      }

      const cssName = kebabCase(name);

      tokens.push(`${cssName}${TOKEN_SUFFIXES[breakpoint]}`);

      const own = style?.getOwn(name, breakpoint);

      if (own !== undefined) {
        cssProperties[
          `--scrivito-style-${cssName}${CUSTOM_PROPERTY_SUFFIXES[breakpoint]}`
        ] = own;
      }
    });
  });

  if (tokens.length === 0) return {};

  return { 'data-scrivito-style': tokens.join(' '), style: cssProperties };
}

function hiddenToken() {
  return isInPlaceEditingActive() || isComparisonActive() ? 'dimmed' : 'hidden';
}
