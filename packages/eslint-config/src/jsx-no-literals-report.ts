import type {Rule} from 'eslint';

import type {AstNode} from './ast-node.js';
import {nodeChildren, stringProp, unknownProp} from './ast-node.js';
import {getAttributeName} from './jsx-no-literals-ast.js';
import type {ResolvedConfig} from './jsx-no-literals-config.js';
import {hasLettersOrNumbers} from './jsx-no-literals-config.js';

/**
 * Reporting helpers for `jsx-no-literals`: whether a template
 * hard-codes copy, the report itself, and the
 * restricted-attributes gate shared by all visitor handlers.
 */

function cookedString(quasi: AstNode): string | undefined {
  // A template element's `value` is a plain {cooked, raw} record,
  // not a node, so it is narrowed here instead of via nodeChild.
  const value: unknown = unknownProp(quasi, 'value');
  if (typeof value !== 'object' || value === null || !('cooked' in value)) {
    return undefined;
  }
  return typeof value.cooked === 'string' ? value.cooked : undefined;
}

/**
 * True when a template literal hard-codes copy: any quasi with
 * letters or numbers, or a string literal with copy directly
 * inside one of its expressions (recursive for nested templates).
 */
export function templateHasCopy(node: AstNode): boolean {
  const quasisHaveCopy = nodeChildren(node, 'quasis').some(quasi => {
    const cooked = cookedString(quasi);
    return cooked !== undefined && hasLettersOrNumbers(cooked);
  });
  if (quasisHaveCopy) return true;
  return nodeChildren(node, 'expressions').some(expression => {
    const value = stringProp(expression, 'value');
    return (
      (expression.type === 'Literal' &&
        value !== undefined &&
        hasLettersOrNumbers(value)) ||
      (expression.type === 'TemplateLiteral' && templateHasCopy(expression))
    );
  });
}

export function reportLiteralNode(
  context: Rule.RuleContext,
  node: AstNode,
  messageId: string,
  resolvedConfig: ResolvedConfig,
): void {
  context.report({
    node,
    messageId,
    data: {
      text: context.sourceCode.getText(node as never).trim(),
      element: resolvedConfig.type === 'override' ? resolvedConfig.name : '',
    },
  });
}

/** True when `attributeNode` passes the restricted-attributes gate. */
export function passesRestrictedAttributes(
  resolvedConfig: ResolvedConfig,
  attributeNode: AstNode,
): boolean {
  if (resolvedConfig.restrictedAttributes.size === 0) return true;
  const attributeName = getAttributeName(attributeNode);
  return (
    !!attributeName && resolvedConfig.restrictedAttributes.has(attributeName)
  );
}
