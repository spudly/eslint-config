import type {AstNode} from './jsx-no-literals-config.js';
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
  if (node.type === 'CallExpression' && node.callee.type === 'Identifier') {
    return node.callee.name === 'require';
  }
  if (node.type === 'MemberExpression') {
    return isRequireStatement(node.object);
  }
  return false;
}

function getMemberElementName(
  node: AstNode,
  renamedImportMap: Map<string, string>,
): ElementNameFragment | undefined {
  const nameFragments: string[] = [];
  let current: AstNode = node.openingElement.name;
  while (current.type === 'JSXMemberExpression') {
    if (current.property.type === 'JSXIdentifier') {
      nameFragments.unshift(current.property.name);
    }
    current = current.object;
  }
  if (current.type !== 'JSXIdentifier') return undefined;
  nameFragments.unshift(current.name);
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
  if (node.openingElement.name.type === 'JSXIdentifier') {
    const name: string = node.openingElement.name.name;
    return {name: renamedImportMap.get(name) || name, compoundName: undefined};
  }
  if (node.openingElement.name.type === 'JSXMemberExpression') {
    return getMemberElementName(node, renamedImportMap);
  }
  return undefined;
}

/** Gets all JSXElement ancestor nodes for the given node. */
export function getJSXElementAncestors(node: AstNode): AstNode[] {
  const ancestors: AstNode[] = [];
  let current: AstNode = node;
  while (current) {
    if (current.type === 'JSXElement') ancestors.push(current);
    current = current.parent;
  }
  return ancestors;
}

export function getParentIgnoringBinaryExpressions(node: AstNode): AstNode {
  let current: AstNode = node;
  while (current.parent.type === 'BinaryExpression') {
    current = current.parent;
  }
  return current.parent;
}

export function getParentAndGrandParent(node: AstNode): {
  parent: AstNode;
  grandParent: AstNode;
} {
  const parent = getParentIgnoringBinaryExpressions(node);
  return {parent, grandParent: parent.parent};
}

export function hasJSXElementParentOrGrandParent(node: AstNode): boolean {
  const {parent, grandParent} = getParentAndGrandParent(node);
  return [parent, grandParent].some(parentNode =>
    jsxElementTypes.has(parentNode.type),
  );
}

/** The name of a JSX attribute node, when it is a plain identifier. */
export function getAttributeName(node: AstNode): string | undefined {
  return node.name.type === 'JSXIdentifier' ? node.name.name : undefined;
}
