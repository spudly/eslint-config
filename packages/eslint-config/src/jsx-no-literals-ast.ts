import type {AstNode} from './ast-node.js';
import {nodeChild, stringProp} from './ast-node.js';
import {jsxElementTypes} from './jsx-no-literals-config.js';

/**
 * Structural AST navigation helpers for the ported
 * `jsx-no-literals` rule; see
 * docs/jsx-and-create-element-rationale.md.
 */

export type ElementNameFragment = {name: string; compoundName?: string};

/**
 * Determines if the given expression is a require statement.
 * Supports nested MemberExpressions, i.e. `require('foo').nested`.
 */
export function isRequireStatement(node: AstNode): boolean {
  if (node.type === 'CallExpression') {
    const callee = nodeChild(node, 'callee');
    return (
      callee?.type === 'Identifier' && stringProp(callee, 'name') === 'require'
    );
  }
  if (node.type === 'MemberExpression') {
    const object = nodeChild(node, 'object');
    return object ? isRequireStatement(object) : false;
  }
  return false;
}

function getMemberElementName(
  node: AstNode,
  renamedImportMap: Map<string, string>,
): ElementNameFragment | undefined {
  const nameFragments: string[] = [];
  const openingElement = nodeChild(node, 'openingElement');
  let current = openingElement ? nodeChild(openingElement, 'name') : undefined;
  while (current?.type === 'JSXMemberExpression') {
    const property = nodeChild(current, 'property');
    if (property?.type === 'JSXIdentifier') {
      const propertyName = stringProp(property, 'name');
      if (propertyName) nameFragments.unshift(propertyName);
    }
    current = nodeChild(current, 'object');
  }
  if (current?.type !== 'JSXIdentifier') return undefined;
  const rootName = stringProp(current, 'name');
  if (!rootName) return undefined;
  nameFragments.unshift(rootName);
  const rootFragment = nameFragments[0];
  if (rootFragment) {
    const rootFragmentRenamed = renamedImportMap.get(rootFragment);
    if (rootFragmentRenamed) nameFragments[0] = rootFragmentRenamed;
  }
  const nameFragment = nameFragments.at(-1);
  return nameFragment
    ? {name: nameFragment, compoundName: nameFragments.join('.')}
    : undefined;
}

/**
 * Gets the name of the given JSX element. Supports nested
 * JSXMemberExpressions, i.e. `<Namespace.Component.SubComponent />`.
 */
export function getJSXElementName(
  node: AstNode,
  renamedImportMap: Map<string, string>,
): ElementNameFragment | undefined {
  const openingElement = nodeChild(node, 'openingElement');
  const nameNode = openingElement
    ? nodeChild(openingElement, 'name')
    : undefined;
  if (nameNode?.type === 'JSXIdentifier') {
    const name = stringProp(nameNode, 'name');
    if (!name) return undefined;
    return {name: renamedImportMap.get(name) ?? name, compoundName: undefined};
  }
  if (nameNode?.type === 'JSXMemberExpression') {
    return getMemberElementName(node, renamedImportMap);
  }
  return undefined;
}

/** Gets all JSXElement ancestor nodes for the given node. */
export function getJSXElementAncestors(node: AstNode): AstNode[] {
  const ancestors: AstNode[] = [];
  let current: AstNode | undefined = node;
  while (current) {
    if (current.type === 'JSXElement') ancestors.push(current);
    current = current.parent ?? undefined;
  }
  return ancestors;
}

export function getParentIgnoringBinaryExpressions(node: AstNode): AstNode {
  let current: AstNode = node;
  while (current.parent?.type === 'BinaryExpression') {
    current = current.parent;
  }
  // A node reached by traversal always has a parent; the node
  // itself is the fallback for a detached root.
  return current.parent ?? current;
}

export function getParentAndGrandParent(node: AstNode): {
  parent: AstNode;
  grandParent: AstNode;
} {
  const parent = getParentIgnoringBinaryExpressions(node);
  return {parent, grandParent: parent.parent ?? parent};
}

export function hasJSXElementParentOrGrandParent(node: AstNode): boolean {
  const {parent, grandParent} = getParentAndGrandParent(node);
  return [parent, grandParent].some(parentNode =>
    jsxElementTypes.has(parentNode.type),
  );
}

/** The name of a JSX attribute node, when it is a plain identifier. */
export function getAttributeName(node: AstNode): string | undefined {
  const nameNode = nodeChild(node, 'name');
  return nameNode?.type === 'JSXIdentifier'
    ? stringProp(nameNode, 'name')
    : undefined;
}
