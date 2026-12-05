import type {Rule} from 'eslint';

import {getAttributeName} from './jsx-no-literals-ast.js';
import type {AstNode, ResolvedConfig} from './jsx-no-literals-config.js';
import {hasLettersOrNumbers} from './jsx-no-literals-config.js';

/**
 * Reporting helpers for `jsx-no-literals`: whether a template
 * hard-codes copy, the report itself, and the
 * restricted-attributes gate shared by all visitor handlers.
 */

/**
 * True when a template literal hard-codes copy: any quasi with
 * letters or numbers, or a string literal with copy directly
 * inside one of its expressions (recursive for nested templates).
 */
export function templateHasCopy(node: AstNode): boolean {
  const quasisHaveCopy = node.quasis.some(
    (quasi: AstNode) =>
      typeof quasi.value.cooked === 'string' &&
      hasLettersOrNumbers(quasi.value.cooked),
  );
  if (quasisHaveCopy) return true;
  return node.expressions.some(
    (expression: AstNode) =>
      (expression.type === 'Literal' &&
        typeof expression.value === 'string' &&
        hasLettersOrNumbers(expression.value)) ||
      (expression.type === 'TemplateLiteral' && templateHasCopy(expression)),
  );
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
      text: context.sourceCode.getText(node).trim(),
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
