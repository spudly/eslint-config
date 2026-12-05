import type {AstNode, StyleExpression} from './stylesheet-context.js';
import {expressionHelpers} from './stylesheet-expressions.js';

const {getColorLiteralsFromExpression, getStyleObjectFromExpression} =
  expressionHelpers;

function branchNodes(node: AstNode): [AstNode, AstNode] {
  return node.type === 'LogicalExpression'
    ? [node.left, node.right]
    : [node.consequent, node.alternate];
}

function getStyleReferenceFromNode(node: AstNode): string[] {
  if (!node) return [];
  if (node.type === 'MemberExpression') {
    return [getStyleReferenceFromExpression(node)];
  }
  if (
    node.type === 'LogicalExpression' ||
    node.type === 'ConditionalExpression'
  ) {
    const [first, second] = branchNodes(node);
    return [
      ...getStyleReferenceFromNode(first),
      ...getStyleReferenceFromNode(second),
    ];
  }
  return [];
}

function collectFromBranches(
  node: AstNode,
  collect: (n: AstNode) => StyleExpression[],
): StyleExpression[] {
  const [first, second] = branchNodes(node);
  return [...collect(first), ...collect(second)];
}

function getStyleObjectExpressionFromNode(node: AstNode): StyleExpression[] {
  if (!node) return [];
  if (node.type === 'ObjectExpression') {
    const result = getStyleObjectFromExpression(node);
    return result ? [result] : [];
  }
  if (
    node.type === 'LogicalExpression' ||
    node.type === 'ConditionalExpression'
  ) {
    return collectFromBranches(node, getStyleObjectExpressionFromNode);
  }
  return [];
}

function getColorLiteralsFromNode(node: AstNode): StyleExpression[] {
  if (!node) return [];
  if (node.type === 'ObjectExpression') {
    const result = getColorLiteralsFromExpression(node);
    return result ? [result] : [];
  }
  if (
    node.type === 'LogicalExpression' ||
    node.type === 'ConditionalExpression'
  ) {
    return collectFromBranches(node, getColorLiteralsFromNode);
  }
  return [];
}

function getObjectName(node: AstNode): string | undefined {
  if (node?.object?.name) {
    return node.object.name;
  }
  return undefined;
}

function getPropertyName(node: AstNode): string | undefined {
  if (node?.property?.name) {
    return node.property.name;
  }
  return undefined;
}

function getStyleReferenceFromExpression(node: AstNode): string {
  const result: string[] = [];
  const name = getObjectName(node);
  if (name) result.push(name);
  const property = getPropertyName(node);
  if (property) result.push(property);
  return result.join('.');
}

function getPotentialStyleReferenceFromMemberExpression(
  node: AstNode,
): string | undefined {
  if (
    node &&
    node.object &&
    node.object.type === 'Identifier' &&
    node.object.name &&
    node.property &&
    node.property.type === 'Identifier' &&
    node.property.name &&
    node.parent.type !== 'MemberExpression'
  ) {
    return [node.object.name, node.property.name].join('.');
  }
  return undefined;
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
