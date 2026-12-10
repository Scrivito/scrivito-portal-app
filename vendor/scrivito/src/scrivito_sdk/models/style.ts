export type StyleBreakpoint = 'desktop' | 'tablet' | 'mobile';

export const STYLE_BREAKPOINTS: readonly StyleBreakpoint[] = [
  'desktop',
  'tablet',
  'mobile',
];

interface StyleProperties {
  opacity?: string;
  hidden?: string;
  textAlign?: string;
  width?: string;
  height?: string;
  maxWidth?: string;
  minHeight?: string;
  marginTop?: string;
  marginRight?: string;
  marginBottom?: string;
  marginLeft?: string;
  paddingTop?: string;
  paddingRight?: string;
  paddingBottom?: string;
  paddingLeft?: string;
  fontSize?: string;
  fontWeight?: string;
  color?: string;
  lineHeight?: string;
  letterSpacing?: string;
  textTransform?: string;
  backgroundColor?: string;
  borderTopWidth?: string;
  borderRightWidth?: string;
  borderBottomWidth?: string;
  borderLeftWidth?: string;
  borderTopStyle?: string;
  borderRightStyle?: string;
  borderBottomStyle?: string;
  borderLeftStyle?: string;
  borderTopColor?: string;
  borderRightColor?: string;
  borderBottomColor?: string;
  borderLeftColor?: string;
  borderTopLeftRadius?: string;
  borderTopRightRadius?: string;
  borderBottomRightRadius?: string;
  borderBottomLeftRadius?: string;
  objectFit?: string;
}

export type StylePropertyName = keyof StyleProperties;

export const STYLE_LENGTH_UNITS: readonly string[] = ['px', '%', 'rem'];

const NUMBER = '(?:0|[1-9]\\d*)(?:\\.\\d+)?';
const LENGTH = `${NUMBER}(?:${STYLE_LENGTH_UNITS.join('|')})`;

interface StyleValueType {
  pattern: RegExp;
  notation: string;
}

const LENGTH_TYPE: StyleValueType = {
  pattern: new RegExp(`^${LENGTH}$`),
  notation: '$length',
};

const MARGIN_TYPE: StyleValueType = {
  pattern: new RegExp(`^(?:auto|-?${LENGTH})$`),
  notation: '$signedLength | auto',
};

const BORDER_WIDTH_TYPE: StyleValueType = {
  pattern: new RegExp(`^${NUMBER}(?:px|rem)$`),
  notation: '$borderWidth',
};

const BORDER_STYLE_TYPE = choiceType([
  'none',
  'solid',
  'dashed',
  'dotted',
  'double',
]);

const COLOR_TYPE: StyleValueType = {
  pattern: /^#(?:[0-9a-f]{6}|[0-9a-f]{8})$/i,
  notation: '$color',
};

const STYLE_PROPERTY_VALUE_TYPES: Record<StylePropertyName, StyleValueType> = {
  opacity: { pattern: /^(?:0(?:\.\d+)?|1(?:\.0+)?)$/, notation: '$fraction' },
  hidden: choiceType(['true', 'false']),
  textAlign: choiceType(['left', 'center', 'right']),
  width: LENGTH_TYPE,
  height: LENGTH_TYPE,
  maxWidth: LENGTH_TYPE,
  minHeight: LENGTH_TYPE,
  marginTop: MARGIN_TYPE,
  marginRight: MARGIN_TYPE,
  marginBottom: MARGIN_TYPE,
  marginLeft: MARGIN_TYPE,
  paddingTop: LENGTH_TYPE,
  paddingRight: LENGTH_TYPE,
  paddingBottom: LENGTH_TYPE,
  paddingLeft: LENGTH_TYPE,
  fontSize: LENGTH_TYPE,
  fontWeight: choiceType([
    '100',
    '200',
    '300',
    '400',
    '500',
    '600',
    '700',
    '800',
    '900',
  ]),
  color: COLOR_TYPE,
  lineHeight: { pattern: new RegExp(`^${NUMBER}$`), notation: '$number' },
  letterSpacing: {
    pattern: new RegExp(`^-?${NUMBER}(?:px|rem)$`),
    notation: '$spacing',
  },
  textTransform: choiceType(['none', 'uppercase', 'lowercase', 'capitalize']),
  backgroundColor: COLOR_TYPE,
  borderTopWidth: BORDER_WIDTH_TYPE,
  borderRightWidth: BORDER_WIDTH_TYPE,
  borderBottomWidth: BORDER_WIDTH_TYPE,
  borderLeftWidth: BORDER_WIDTH_TYPE,
  borderTopStyle: BORDER_STYLE_TYPE,
  borderRightStyle: BORDER_STYLE_TYPE,
  borderBottomStyle: BORDER_STYLE_TYPE,
  borderLeftStyle: BORDER_STYLE_TYPE,
  borderTopColor: COLOR_TYPE,
  borderRightColor: COLOR_TYPE,
  borderBottomColor: COLOR_TYPE,
  borderLeftColor: COLOR_TYPE,
  borderTopLeftRadius: LENGTH_TYPE,
  borderTopRightRadius: LENGTH_TYPE,
  borderBottomRightRadius: LENGTH_TYPE,
  borderBottomLeftRadius: LENGTH_TYPE,
  objectFit: choiceType(['fill', 'contain', 'cover', 'none', 'scale-down']),
};

export const STYLE_PROPERTY_NAMES = Object.keys(
  STYLE_PROPERTY_VALUE_TYPES,
) as StylePropertyName[];

export function stylePropertyValueNotation(name: StylePropertyName): string {
  return STYLE_PROPERTY_VALUE_TYPES[name].notation;
}

type StylePojo = {
  [breakpoint in StyleBreakpoint]?: StyleProperties;
};

/** @public */
export class Style {
  private readonly properties: StylePojo;

  /** @internal */
  constructor(pojo?: unknown) {
    this.properties = normalizeStylePojo(pojo);
  }

  /** @internal */
  get(
    name: StylePropertyName,
    breakpoint: StyleBreakpoint = 'desktop',
  ): string | undefined {
    return this.getOwn(name, breakpoint) ?? this.getOwn(name, 'desktop');
  }

  /** @internal */
  getOwn(
    name: StylePropertyName,
    breakpoint: StyleBreakpoint = 'desktop',
  ): string | undefined {
    return this.properties[breakpoint]?.[name];
  }

  /** @internal */
  set(
    name: StylePropertyName,
    value: string | undefined,
    breakpoint: StyleBreakpoint = 'desktop',
  ): Style {
    return new Style({
      ...this.properties,
      [breakpoint]: { ...this.properties[breakpoint], [name]: value },
    });
  }

  /** @internal */
  hasOwnSettings(breakpoint: StyleBreakpoint): boolean {
    return this.properties[breakpoint] !== undefined;
  }

  /** @internal */
  withoutSettings(breakpoint: StyleBreakpoint): Style {
    return new Style({ ...this.properties, [breakpoint]: undefined });
  }

  /** @internal */
  isEmpty(): boolean {
    return Object.keys(this.properties).length === 0;
  }

  /** @internal */
  toPojo(): StylePojo {
    return this.properties;
  }
}

export const EMPTY_STYLE = new Style();

export function parseStyle(json: string): Style {
  if (json === '') return EMPTY_STYLE;

  try {
    return new Style(JSON.parse(json));
  } catch {
    return EMPTY_STYLE;
  }
}

export function serializeStyle(style: Style): string {
  return style.isEmpty() ? '' : JSON.stringify(style.toPojo());
}

function normalizeStylePojo(pojo: unknown): StylePojo {
  if (!isObject(pojo)) return {};

  const normalized: StylePojo = {};

  STYLE_BREAKPOINTS.forEach((breakpoint) => {
    const properties = pojo[breakpoint];
    if (!isObject(properties)) return;

    const normalizedProperties: StyleProperties = {};

    STYLE_PROPERTY_NAMES.forEach((name) => {
      const value = properties[name];

      if (isValidStylePropertyValue(name, value)) {
        normalizedProperties[name] = value;
      }
    });

    if (Object.keys(normalizedProperties).length > 0) {
      normalized[breakpoint] = Object.freeze(normalizedProperties);
    }
  });

  return Object.freeze(normalized);
}

export function isValidStylePropertyValue(
  name: StylePropertyName,
  value: unknown,
): value is string {
  return (
    typeof value === 'string' &&
    STYLE_PROPERTY_VALUE_TYPES[name].pattern.test(value)
  );
}

function choiceType(values: string[]): StyleValueType {
  return {
    pattern: new RegExp(`^(?:${values.join('|')})$`),
    notation: values.join(' | '),
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
