import type {Rule} from 'eslint';

import {
  setCurrentContent,
  type AstNode,
  type StyleExpression,
} from './stylesheet-context.js';
import {referenceHelpers} from './stylesheet-references.js';

function hasArrayOfStyleReferences(node: AstNode): boolean {
  return Boolean(
    node &&
    node.type === 'JSXExpressionContainer' &&
    node.expression &&
    node.expression.type === 'ArrayExpression',
  );
}

function collectStyleObjectExpressions(
  node: AstNode,
  context: Rule.RuleContext,
): StyleExpression[] {
  setCurrentContent(context);
  if (hasArrayOfStyleReferences(node)) {
    return collectStyleObjectExpressionFromContainers(node.expression.elements);
  }
  if (node?.expression) {
    return referenceHelpers.getStyleObjectExpressionFromNode(node.expression);
  }
  return [];
}

function collectColorLiterals(
  node: AstNode,
  context: Rule.RuleContext,
): StyleExpression[] {
  if (!node) return [];
  setCurrentContent(context);
  if (hasArrayOfStyleReferences(node)) {
    return collectColorLiteralsFromContainers(node.expression.elements);
  }
  if (node.type === 'ObjectExpression') {
    return referenceHelpers.getColorLiteralsFromNode(node);
  }
  return referenceHelpers.getColorLiteralsFromNode(node.expression);
}

function collectStyleObjectExpressionFromContainers(
  nodes: AstNode[],
): StyleExpression[] {
  let objectExpressions: StyleExpression[] = [];
  for (const node of nodes) {
    objectExpressions = objectExpressions.concat(
      referenceHelpers.getStyleObjectExpressionFromNode(node),
    );
  }
  return objectExpressions;
}

function collectColorLiteralsFromContainers(
  nodes: AstNode[],
): StyleExpression[] {
  let colorLiterals: StyleExpression[] = [];
  for (const node of nodes) {
    colorLiterals = colorLiterals.concat(
      referenceHelpers.getColorLiteralsFromNode(node),
    );
  }
  return colorLiterals;
}

export const collectionHelpers = {
  collectColorLiterals,
  collectColorLiteralsFromContainers,
  collectStyleObjectExpressionFromContainers,
  collectStyleObjectExpressions,
  hasArrayOfStyleReferences,
};
