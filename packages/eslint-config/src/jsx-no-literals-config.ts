/**
 * Types, option normalization, and schemas for the ported
 * `jsx-no-literals` rule. Long-form rationale:
 * docs/jsx-and-create-element-rationale.md.
 */

// AST nodes are handled structurally, so this alias is `any`.
export type AstNode = any;

export type ElementConfig = {
  type: 'element';
  noStrings: boolean;
  allowedStrings: Set<string>;
  ignoreProps: boolean;
  noAttributeStrings: boolean;
  restrictedAttributes: Set<string>;
};

export type OverrideConfig = Omit<ElementConfig, 'type'> & {
  type: 'override';
  name: string;
  allowElement: boolean;
  applyToNestedElements: boolean;
};

export type ResolvedConfig = ElementConfig | OverrideConfig;

export type Config = ElementConfig & {
  elementOverrides: Record<string, OverrideConfig>;
};

export type RawElementConfig = {
  noStrings?: boolean;
  allowedStrings?: string[];
  ignoreProps?: boolean;
  noAttributeStrings?: boolean;
  restrictedAttributes?: string[];
};

export type RawConfig = RawElementConfig & {
  elementOverrides?: Record<
    string,
    RawElementConfig & {allowElement?: boolean; applyToNestedElements?: boolean}
  >;
};

export function trimIfString(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

const LETTER_OR_NUMBER = /[\p{L}\p{N}]/u;

/** True when a literal's text carries letters or numbers — i.e. copy. */
export function hasLettersOrNumbers(value: string): boolean {
  return LETTER_OR_NUMBER.test(value);
}

export const reOverridableElement = /^[A-Z][\w.]*$/;
export const reIsWhiteSpace = /^[\s]+$/;
export const jsxElementTypes = new Set(['JSXElement', 'JSXFragment']);
export const standardJSXNodeParentTypes = new Set([
  'JSXAttribute',
  'JSXElement',
  'JSXExpressionContainer',
  'JSXFragment',
]);

export const messages = {
  invalidPropValue: 'Invalid prop value: "{{text}}"',
  invalidPropValueInElement: 'Invalid prop value: "{{text}}" in {{element}}',
  noStringsInAttributes: 'Strings not allowed in attributes: "{{text}}"',
  noStringsInAttributesInElement:
    'Strings not allowed in attributes: "{{text}}" in {{element}}',
  noStringsInJSX: 'Strings not allowed in JSX files: "{{text}}"',
  noStringsInJSXInElement:
    'Strings not allowed in JSX files: "{{text}}" in {{element}}',
  literalNotInJSXExpression:
    'Missing JSX expression container around literal string: "{{text}}"',
  literalNotInJSXExpressionInElement:
    'Missing JSX expression container around literal string: "{{text}}" in {{element}}',
};

export const commonPropertiesSchema = {
  noStrings: {type: 'boolean'},
  allowedStrings: {
    type: 'array',
    uniqueItems: true,
    items: {type: 'string'},
  },
  ignoreProps: {type: 'boolean'},
  noAttributeStrings: {type: 'boolean'},
  restrictedAttributes: {
    type: 'array',
    uniqueItems: true,
    items: {type: 'string'},
  },
};

export const elementOverridesSchema = {
  type: 'object',
  patternProperties: {
    [reOverridableElement.source]: {
      type: 'object',
      properties: {
        applyToNestedElements: {type: 'boolean'},
        ...commonPropertiesSchema,
      },
    },
  },
};

/** Normalizes the element portion of the config. */
export function normalizeElementConfig(
  config: RawElementConfig,
): ElementConfig {
  return {
    type: 'element',
    noStrings: !!config.noStrings,
    allowedStrings: new Set(
      (config.allowedStrings ?? []).map(value => trimIfString(value) as string),
    ),
    ignoreProps: !!config.ignoreProps,
    noAttributeStrings: !!config.noAttributeStrings,
    restrictedAttributes: new Set(config.restrictedAttributes ?? []),
  };
}

function toOverride(
  elementName: string,
  rawElementConfig: RawElementConfig & {
    allowElement?: boolean;
    applyToNestedElements?: boolean;
  },
): [string, OverrideConfig] {
  const override: OverrideConfig = {
    ...normalizeElementConfig(rawElementConfig),
    type: 'override',
    name: elementName,
    allowElement: !!rawElementConfig.allowElement,
    applyToNestedElements:
      rawElementConfig.applyToNestedElements === undefined ||
      !!rawElementConfig.applyToNestedElements,
  };
  return [elementName, override];
}

/** Normalizes the config and applies default values to all options. */
export function normalizeConfig(config: RawConfig): Config {
  const normalizedConfig: Config = {
    ...normalizeElementConfig(config),
    elementOverrides: {},
  };
  if (config.elementOverrides) {
    normalizedConfig.elementOverrides = Object.fromEntries(
      Object.entries(config.elementOverrides).flatMap(
        ([elementName, rawElementConfig]) => {
          if (!reOverridableElement.test(elementName)) return [];
          return [toOverride(elementName, rawElementConfig)];
        },
      ),
    );
  }
  return normalizedConfig;
}
