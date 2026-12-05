import type {AstNode} from './ast-node.js';
import {
  cookedValue,
  nameProp,
  nodeChild,
  nodeChildren,
  stringProp,
} from './ast-node.js';

export type {AstNode} from './ast-node.js';

export type Variables = Map<string, AstNode>;

export function calleeName(callee: AstNode): string | undefined {
  if (callee.type === 'Identifier') return nameProp(callee);
  if (callee.type === 'MemberExpression') {
    const property = nodeChild(callee, 'property');
    if (property?.type === 'Identifier') return nameProp(property);
  }
  return undefined;
}

function objectFragments(
  node: AstNode,
  variables: Variables,
  depth: number,
): string[] {
  return nodeChildren(node, 'properties').flatMap(prop =>
    stringFragments(
      prop.type === 'Property' ? (nodeChild(prop, 'value') ?? prop) : prop,
      variables,
      depth + 1,
    ),
  );
}

function literalFragments(node: AstNode): string[] {
  const value = stringProp(node, 'value');
  return value === undefined ? [] : [value];
}

function templateFragments(node: AstNode): string[] {
  return nodeChildren(node, 'quasis')
    .map(quasi => cookedValue(quasi) ?? '')
    .filter(Boolean);
}

function binaryFragments(
  node: AstNode,
  variables: Variables,
  depth: number,
): string[] {
  const left = nodeChild(node, 'left');
  const right = nodeChild(node, 'right');
  return [
    ...(left ? stringFragments(left, variables, depth + 1) : []),
    ...(right ? stringFragments(right, variables, depth + 1) : []),
  ];
}

function callFragments(
  node: AstNode,
  variables: Variables,
  depth: number,
): string[] {
  return nodeChildren(node, 'arguments').flatMap(arg =>
    stringFragments(arg, variables, depth + 1),
  );
}

function identifierFragments(
  node: AstNode,
  variables: Variables,
  depth: number,
): string[] {
  const name = nameProp(node);
  const init = name ? variables.get(name) : undefined;
  return init ? stringFragments(init, variables, depth + 1) : [];
}

function arrayFragments(
  node: AstNode,
  variables: Variables,
  depth: number,
): string[] {
  return nodeChildren(node, 'elements').flatMap(el =>
    stringFragments(el, variables, depth + 1),
  );
}

/** All statically known string fragments inside an expression. */
export function stringFragments(
  node: AstNode | undefined,
  variables: Variables,
  depth = 0,
): string[] {
  if (!node || depth > 6) return [];
  if (node.type === 'Literal') return literalFragments(node);
  if (node.type === 'TemplateLiteral') return templateFragments(node);
  if (node.type === 'BinaryExpression')
    return binaryFragments(node, variables, depth);
  if (node.type === 'CallExpression')
    return callFragments(node, variables, depth);
  if (node.type === 'Identifier')
    return identifierFragments(node, variables, depth);
  if (node.type === 'MemberExpression') {
    const object = nodeChild(node, 'object');
    return object ? stringFragments(object, variables, depth + 1) : [];
  }
  if (node.type === 'ArrayExpression')
    return arrayFragments(node, variables, depth);
  if (node.type === 'ObjectExpression')
    return objectFragments(node, variables, depth);
  if (node.type === 'SpreadElement') {
    const argument = nodeChild(node, 'argument');
    return argument ? stringFragments(argument, variables, depth + 1) : [];
  }
  return [];
}
