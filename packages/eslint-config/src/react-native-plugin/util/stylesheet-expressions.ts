import {
  isAstNode,
  nameProp,
  nodeChild,
  nodeChildren,
  stringProp,
  unknownProp,
  type AstNode,
} from '../../ast-node.js';

import {
  getSourceCodeText,
  type StyleExpression,
} from './stylesheet-context.js';

/**
 * The name a style property is stored under: identifier keys carry
 * it in `name`, literal keys in `value`. Anything else has no
 * usable key name.
 */
function propertyKeyName(p: AstNode): string | undefined {
  const key = nodeChild(p, 'key');
  if (!key) return undefined;
  return nameProp(key) ?? stringProp(key, 'value');
}

function styleValueFromProperty(
  p: AstNode,
  obj: Record<string, unknown>,
): boolean {
  const value = nodeChild(p, 'value');
  const keyName = propertyKeyName(p);
  if (!value || keyName === undefined) return false;
  if (value.type === 'Literal') {
    obj[keyName] = unknownProp(value, 'value');
    return true;
  }
  if (value.type === 'ConditionalExpression') {
    const consequent = nodeChild(value, 'consequent');
    const alternate = nodeChild(value, 'alternate');
    if (consequent?.type === 'Literal' || alternate?.type === 'Literal') {
      obj[keyName] = getSourceCodeText(value);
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
  const value = nodeChild(p, 'value');
  const keyName = propertyKeyName(p);
  if (!value || keyName === undefined) return false;
  if (value.type !== 'UnaryExpression') return false;
  const argument = nodeChild(value, 'argument');
  if (argument?.type !== 'Literal') return false;
  const argumentValue: unknown = unknownProp(argument, 'value');
  const operator = stringProp(value, 'operator');
  if (operator === '-') {
    if (typeof argumentValue !== 'number') return false;
    obj[keyName] = -1 * argumentValue;
    return true;
  }
  if (operator === '+') {
    obj[keyName] = argumentValue;
    return true;
  }
  return false;
}

function getStyleObjectFromNode(node: AstNode): StyleExpression | undefined {
  const obj: Record<string, unknown> = {};
  let invalid = false;
  for (const p of nodeChildren(node, 'properties')) {
    if (!nodeChild(p, 'value') || !nodeChild(p, 'key')) continue;
    if (styleValueFromProperty(p, obj)) invalid = true;
  }
  return invalid ? {expression: obj, node} : undefined;
}

function colorValueFromProperty(
  p: AstNode,
  obj: Record<string, unknown>,
): boolean {
  const keyName = propertyKeyName(p);
  if (keyName === undefined) return false;
  if (!keyName.toLowerCase().includes('color')) return false;
  const value = nodeChild(p, 'value');
  if (!value) return false;
  if (value.type === 'Literal') {
    obj[keyName] = unknownProp(value, 'value');
    return true;
  }
  if (value.type === 'ConditionalExpression') {
    const consequent = nodeChild(value, 'consequent');
    const alternate = nodeChild(value, 'alternate');
    if (consequent?.type === 'Literal' || alternate?.type === 'Literal') {
      obj[keyName] = getSourceCodeText(value);
      return true;
    }
  }
  return false;
}

function getColorLiteralsFromNode(
  node: AstNode,
): StyleExpression | undefined {
  const obj: Record<string, unknown> = {};
  let invalid = false;
  for (const p of nodeChildren(node, 'properties')) {
    if (colorValueFromProperty(p, obj)) invalid = true;
  }
  return invalid ? {expression: obj, node} : undefined;
}

/**
 * Callers in the vendored plugin still hand over untyped nodes, so
 * the exported helpers accept `unknown` and narrow through
 * `isAstNode` — the typed implementations above never see an
 * un-narrowed node.
 */
function getStyleObjectFromExpression(
  node: unknown,
): StyleExpression | undefined {
  return isAstNode(node) ? getStyleObjectFromNode(node) : undefined;
}

function getColorLiteralsFromExpression(
  node: unknown,
): StyleExpression | undefined {
  return isAstNode(node) ? getColorLiteralsFromNode(node) : undefined;
}

export const expressionHelpers = {
  getColorLiteralsFromExpression,
  getStyleObjectFromExpression,
};
