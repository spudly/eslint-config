import {
  getSourceCodeText,
  type AstNode,
  type StyleExpression,
} from './stylesheet-context.js';

function styleValueFromProperty(
  p: AstNode,
  obj: Record<string, unknown>,
): boolean {
  if (p.value.type === 'Literal') {
    obj[p.key.name] = p.value.value;
    return true;
  }
  if (p.value.type === 'ConditionalExpression') {
    const innerNode = p.value;
    if (
      innerNode.consequent.type === 'Literal' ||
      innerNode.alternate.type === 'Literal'
    ) {
      obj[p.key.name] = getSourceCodeText(innerNode);
      return true;
    }
    return false;
  }
  return unaryValueFromProperty(p, obj);
}

function unaryValueFromProperty(
  p: AstNode,
  obj: Record<string, unknown>,
): boolean {
  if (p.value.type !== 'UnaryExpression') return false;
  if (p.value.argument.type !== 'Literal') return false;
  if (p.value.operator === '-') {
    obj[p.key.name] = -1 * p.value.argument.value;
    return true;
  }
  if (p.value.operator === '+') {
    obj[p.key.name] = p.value.argument.value;
    return true;
  }
  return false;
}

function getStyleObjectFromExpression(
  node: AstNode,
): StyleExpression | undefined {
  const obj: Record<string, unknown> = {};
  let invalid = false;
  if (node.properties?.length) {
    for (const p of node.properties as AstNode[]) {
      if (!p.value || !p.key) continue;
      if (styleValueFromProperty(p, obj)) invalid = true;
    }
  }
  return invalid ? {expression: obj, node} : undefined;
}

function colorValueFromProperty(
  p: AstNode,
  obj: Record<string, unknown>,
): boolean {
  if (!p.key?.name?.toLowerCase().includes('color')) return false;
  if (p.value.type === 'Literal') {
    obj[p.key.name] = p.value.value;
    return true;
  }
  if (p.value.type === 'ConditionalExpression') {
    const innerNode = p.value;
    if (
      innerNode.consequent.type === 'Literal' ||
      innerNode.alternate.type === 'Literal'
    ) {
      obj[p.key.name] = getSourceCodeText(innerNode);
      return true;
    }
  }
  return false;
}

function getColorLiteralsFromExpression(
  node: AstNode,
): StyleExpression | undefined {
  const obj: Record<string, unknown> = {};
  let invalid = false;
  if (node.properties?.length) {
    for (const p of node.properties as AstNode[]) {
      if (colorValueFromProperty(p, obj)) invalid = true;
    }
  }
  return invalid ? {expression: obj, node} : undefined;
}

export const expressionHelpers = {
  getColorLiteralsFromExpression,
  getStyleObjectFromExpression,
};
