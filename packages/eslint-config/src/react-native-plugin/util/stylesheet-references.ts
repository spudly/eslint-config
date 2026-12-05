import {
  isAstNode,
  nameProp,
  nodeChild,
  type AstNode,
} from '../../ast-node.js';

import type {StyleExpression} from './stylesheet-context.js';
import {expressionHelpers} from './stylesheet-expressions.js';

const {getColorLiteralsFromExpression, getStyleObjectFromExpression} =
  expressionHelpers;

function branchNodes(
  node: AstNode,
): [AstNode | undefined, AstNode | undefined] {
  return node.type === 'LogicalExpression'
    ? [nodeChild(node, 'left'), nodeChild(node, 'right')]
    : [nodeChild(node, 'consequent'), nodeChild(node, 'alternate')];
}

function getStyleReferenceFromNodeInNode(node: AstNode): string[] {
  if (node.type === 'MemberExpression') {
    return [getStyleReferenceFromExpressionInNode(node)];
  }
  if (
    node.type === 'LogicalExpression' ||
    node.type === 'ConditionalExpression'
  ) {
    const [first, second] = branchNodes(node);
    return [
      ...(first ? getStyleReferenceFromNodeInNode(first) : []),
      ...(second ? getStyleReferenceFromNodeInNode(second) : []),
    ];
  }
  return [];
}

function collectFromBranches(
  node: AstNode,
  collect: (n: AstNode) => StyleExpression[],
): StyleExpression[] {
  const [first, second] = branchNodes(node);
  return [
    ...(first ? collect(first) : []),
    ...(second ? collect(second) : []),
  ];
}

function getStyleObjectExpressionFromNodeInNode(
  node: AstNode,
): StyleExpression[] {
  if (node.type === 'ObjectExpression') {
    const result = getStyleObjectFromExpression(node);
    return result ? [result] : [];
  }
  if (
    node.type === 'LogicalExpression' ||
    node.type === 'ConditionalExpression'
  ) {
    return collectFromBranches(node, getStyleObjectExpressionFromNodeInNode);
  }
  return [];
}

function getColorLiteralsFromNodeInNode(node: AstNode): StyleExpression[] {
  if (node.type === 'ObjectExpression') {
    const result = getColorLiteralsFromExpression(node);
    return result ? [result] : [];
  }
  if (
    node.type === 'LogicalExpression' ||
    node.type === 'ConditionalExpression'
  ) {
    return collectFromBranches(node, getColorLiteralsFromNodeInNode);
  }
  return [];
}

function getObjectNameInNode(node: AstNode): string | undefined {
  const object = nodeChild(node, 'object');
  return object ? nameProp(object) : undefined;
}

function getPropertyNameInNode(node: AstNode): string | undefined {
  const property = nodeChild(node, 'property');
  return property ? nameProp(property) : undefined;
}

function getStyleReferenceFromExpressionInNode(node: AstNode): string {
  const result: string[] = [];
  const name = getObjectNameInNode(node);
  if (name) result.push(name);
  const property = getPropertyNameInNode(node);
  if (property) result.push(property);
  return result.join('.');
}

function getPotentialStyleReferenceFromMemberExpressionInNode(
  node: AstNode,
): string | undefined {
  const object = nodeChild(node, 'object');
  if (object?.type !== 'Identifier') return undefined;
  const objectName = nameProp(object);
  if (!objectName) return undefined;
  const property = nodeChild(node, 'property');
  if (property?.type !== 'Identifier') return undefined;
  const propertyName = nameProp(property);
  if (!propertyName) return undefined;
  const parent = node.parent ?? undefined;
  if (parent?.type === 'MemberExpression') return undefined;
  return [objectName, propertyName].join('.');
}

// Exported helpers accept `unknown` and narrow through `isAstNode`:
// callers in the vendored plugin still hand over untyped nodes, so
// the typed implementations above never see an un-narrowed node.
function getStyleReferenceFromNode(node: unknown): string[] {
  return isAstNode(node) ? getStyleReferenceFromNodeInNode(node) : [];
}

function getStyleObjectExpressionFromNode(node: unknown): StyleExpression[] {
  return isAstNode(node)
    ? getStyleObjectExpressionFromNodeInNode(node)
    : [];
}

function getColorLiteralsFromNode(node: unknown): StyleExpression[] {
  return isAstNode(node) ? getColorLiteralsFromNodeInNode(node) : [];
}

function getObjectName(node: unknown): string | undefined {
  return isAstNode(node) ? getObjectNameInNode(node) : undefined;
}

function getPropertyName(node: unknown): string | undefined {
  return isAstNode(node) ? getPropertyNameInNode(node) : undefined;
}

function getStyleReferenceFromExpression(node: unknown): string {
  return isAstNode(node) ? getStyleReferenceFromExpressionInNode(node) : '';
}

function getPotentialStyleReferenceFromMemberExpression(
  node: unknown,
): string | undefined {
  return isAstNode(node)
    ? getPotentialStyleReferenceFromMemberExpressionInNode(node)
    : undefined;
}

export const referenceHelpers = {
  getColorLiteralsFromExpression,
  getColorLiteralsFromNode,
  getObjectName,
  getPotentialStyleReferenceFromMemberExpression,
  getPropertyName,
  getStyleObjectExpressionFromNode,
  getStyleObjectFromExpression,
  getStyleReferenceFromExpression,
  getStyleReferenceFromNode,
};
