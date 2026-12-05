/**
 * Vendored from eslint-plugin-react-native 5.0.0 (MIT) — see NOTICE.
 *
 * @fileoverview Enforce no single element style arrays
 * @author Michael Gall
 *
 * ESLint 10 adaptation: `context.getSourceCode()` became
 * `context.sourceCode`.
 */
import type {Rule} from 'eslint';

import {
  isAstNode,
  nameProp,
  nodeChild,
  nodeChildren,
  unknownProp,
  type AstNode,
} from '../../ast-node.js';

type SourceCode = Rule.RuleContext['sourceCode'];
// EslintNode: the parser's concrete node view (see sort-styles-fix).
type EslintNode = Parameters<SourceCode['getCommentsBefore']>[0];

function toEslintNode(node: AstNode): EslintNode {
  return node as unknown as EslintNode;
}

function reportNode(
  context: Rule.RuleContext,
  jsxAttribute: AstNode,
  expression: AstNode,
): void {
  const realStyleNode = nodeChildren(expression, 'elements')[0];
  if (!realStyleNode) return;
  context.report({
    fix(fixer) {
      const styleSource = context.sourceCode.getText(
        toEslintNode(realStyleNode),
      );
      return fixer.replaceText(toEslintNode(expression), styleSource);
    },
    message:
      'Single element style arrays are not necessary and cause unnecessary re-renders',
    node: toEslintNode(jsxAttribute),
  });
}

function checkJsxAttribute(context: Rule.RuleContext, node: unknown): void {
  if (!isAstNode(node)) return;
  const name = nodeChild(node, 'name');
  if (!name || nameProp(name) !== 'style') return;
  const value = nodeChild(node, 'value');
  if (!value) return;
  const expression = nodeChild(value, 'expression');
  if (expression?.type !== 'ArrayExpression') return;
  const elements: unknown = unknownProp(expression, 'elements');
  if (!Array.isArray(elements) || elements.length !== 1) return;
  reportNode(context, node, expression);
}

const rule: Rule.RuleModule = {
  create(context) {
    return {
      JSXAttribute(node: unknown) {
        checkJsxAttribute(context, node);
      },
    };
  },
  meta: {
    docs: {
      description:
        'Disallow single element style arrays. These cause unnecessary re-renders as the identity of the array always changes',
      recommended: false,
      url: '',
    },
    fixable: 'code',
  },
};

export default rule;
