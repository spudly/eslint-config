import type {AstNode} from './ast-node.js';
import {stringProp, unknownProp} from './ast-node.js';
import {
  getJSXElementAncestors,
  getJSXElementName,
  getParentIgnoringBinaryExpressions,
} from './jsx-no-literals-ast.js';
import type {
  Config,
  OverrideConfig,
  ResolvedConfig,
} from './jsx-no-literals-config.js';
import {
  hasLettersOrNumbers,
  reIsWhiteSpace,
  standardJSXNodeParentTypes,
  trimIfString,
} from './jsx-no-literals-config.js';

function isStandardJSXNode(
  node: AstNode,
  resolvedConfig: ResolvedConfig,
  parent: AstNode,
): boolean {
  const value = stringProp(node, 'value');
  if (
    value === undefined ||
    reIsWhiteSpace.test(value) ||
    !standardJSXNodeParentTypes.has(parent.type)
  ) {
    return false;
  }
  return resolvedConfig.noAttributeStrings
    ? parent.type === 'JSXAttribute' || parent.type === 'JSXElement'
    : parent.type !== 'JSXAttribute';
}

/**
 * Determines whether a given node's value and its immediate parent
 * are viable text nodes that can/should be reported on.
 */
export function isViableTextNode(
  node: AstNode,
  resolvedConfig: ResolvedConfig,
): boolean {
  // A literal with no letters or numbers is not copy.
  const value = stringProp(node, 'value');
  if (value !== undefined && !hasLettersOrNumbers(value)) {
    return false;
  }
  const textValues = [
    trimIfString(unknownProp(node, 'raw')),
    trimIfString(unknownProp(node, 'value')),
  ];
  if (
    textValues.some(
      textValue =>
        typeof textValue === 'string' &&
        resolvedConfig.allowedStrings.has(textValue),
    )
  ) {
    return false;
  }
  const parent = getParentIgnoringBinaryExpressions(node);
  const standard = isStandardJSXNode(node, resolvedConfig, parent);
  if (resolvedConfig.noStrings) return standard;
  return standard && parent.type !== 'JSXExpressionContainer';
}

function overrideForAncestor(
  ancestorElement: AstNode,
  config: Config,
  renamedImportMap: Map<string, string>,
  isClosestJSXAncestor: boolean,
): OverrideConfig | undefined {
  const ancestor = getJSXElementName(ancestorElement, renamedImportMap);
  if (!ancestor?.name) return undefined;
  const ancestorElements = config.elementOverrides[ancestor.name];
  const ancestorConfig = ancestor.compoundName
    ? (config.elementOverrides[ancestor.compoundName] ?? ancestorElements)
    : ancestorElements;
  if (
    ancestorConfig &&
    (isClosestJSXAncestor || ancestorConfig.applyToNestedElements)
  ) {
    return ancestorConfig;
  }
  return undefined;
}

/**
 * Gets an override config for a given node, traversing the ancestor
 * tree for an override that also applies to the current node.
 */
export function getOverrideConfig(
  node: AstNode,
  config: Config,
  renamedImportMap: Map<string, string>,
): OverrideConfig | undefined {
  if (Object.keys(config.elementOverrides).length === 0) return undefined;
  const allAncestorElements = getJSXElementAncestors(node);
  for (const ancestorElement of allAncestorElements) {
    const found = overrideForAncestor(
      ancestorElement,
      config,
      renamedImportMap,
      ancestorElement === allAncestorElements[0],
    );
    if (found) return found;
  }
  return undefined;
}

export function shouldAllowElement(resolvedConfig: ResolvedConfig): boolean {
  return resolvedConfig.type === 'override' && resolvedConfig.allowElement;
}

export function defaultMessageId(
  ancestorIsJSXElement: boolean,
  resolvedConfig: ResolvedConfig,
): string {
  if (resolvedConfig.noAttributeStrings && !ancestorIsJSXElement) {
    return resolvedConfig.type === 'override'
      ? 'noStringsInAttributesInElement'
      : 'noStringsInAttributes';
  }
  if (resolvedConfig.noStrings) {
    return resolvedConfig.type === 'override'
      ? 'noStringsInJSXInElement'
      : 'noStringsInJSX';
  }
  return resolvedConfig.type === 'override'
    ? 'literalNotInJSXExpressionInElement'
    : 'literalNotInJSXExpression';
}
