import type {Rule} from 'eslint';

import {
  isAstNode,
  nodeChild,
  nodeChildren,
  type AstNode,
} from '../../ast-node.js';

import {setCurrentContent, type StyleExpression} from './stylesheet-context.js';
import {referenceHelpers} from './stylesheet-references.js';

function hasArrayOfStyleReferencesInNode(node: AstNode): boolean {
  const expression = nodeChild(node, 'expression');
  return (
    node.type === 'JSXExpressionContainer' &&
    expression?.type === 'ArrayExpression'
  );
}

function collectStyleObjectExpressionsInNode(
  node: AstNode,
  context: Rule.RuleContext,
): StyleExpression[] {
  setCurrentContent(context);
  const expression = nodeChild(node, 'expression');
  if (hasArrayOfStyleReferencesInNode(node)) {
    return expression
      ? collectStyleObjectExpressionFromContainers(
          nodeChildren(expression, 'elements'),
        )
      : [];
  }
  if (expression) {
    return referenceHelpers.getStyleObjectExpressionFromNode(expression);
  }
  return [];
}

function collectColorLiteralsInNode(
  node: AstNode,
  context: Rule.RuleContext,
): StyleExpression[] {
  setCurrentContent(context);
  const expression = nodeChild(node, 'expression');
  if (hasArrayOfStyleReferencesInNode(node)) {
    return expression
      ? collectColorLiteralsFromContainers(nodeChildren(expression, 'elements'))
      : [];
  }
  if (node.type === 'ObjectExpression') {
    return referenceHelpers.getColorLiteralsFromNode(node);
  }
  return referenceHelpers.getColorLiteralsFromNode(expression);
}

function collectStyleObjectExpressionFromContainers(
  nodes: AstNode[],
): StyleExpression[] {
  const objectExpressions: StyleExpression[] = [];
  for (const node of nodes) {
    objectExpressions.push(
      ...referenceHelpers.getStyleObjectExpressionFromNode(node),
    );
  }
  return objectExpressions;
}

function collectColorLiteralsFromContainers(
  nodes: AstNode[],
): StyleExpression[] {
  const colorLiterals: StyleExpression[] = [];
  for (const node of nodes) {
    colorLiterals.push(...referenceHelpers.getColorLiteralsFromNode(node));
  }
  return colorLiterals;
}

// Exported helpers accept `unknown` and narrow through `isAstNode`:
// callers in the vendored plugin still hand over untyped nodes, so
// the typed implementations above never see an un-narrowed node.
function hasArrayOfStyleReferences(node: unknown): boolean {
  return isAstNode(node) ? hasArrayOfStyleReferencesInNode(node) : false;
}

function collectStyleObjectExpressions(
  node: unknown,
  context: Rule.RuleContext,
): StyleExpression[] {
  setCurrentContent(context);
  return isAstNode(node)
    ? collectStyleObjectExpressionsInNode(node, context)
    : [];
}

function collectColorLiterals(
  node: unknown,
  context: Rule.RuleContext,
): StyleExpression[] {
  if (!isAstNode(node)) return [];
  return collectColorLiteralsInNode(node, context);
}

export const collectionHelpers = {
  collectColorLiterals,
  collectColorLiteralsFromContainers,
  collectStyleObjectExpressionFromContainers,
  collectStyleObjectExpressions,
  hasArrayOfStyleReferences,
};
