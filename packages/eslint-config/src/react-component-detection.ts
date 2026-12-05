import type {AstNode as TypedNode} from './ast-node.js';
import {
  childNodes,
  hasProp,
  isAstNode,
  nodeChild,
  stringProp,
} from './ast-node.js';

/**
 * Shared syntactic component detection for the hand-written rules
 * (issues #76/#77), shared so they cannot drift on what a component
 * is: a PascalCase function whose own body returns JSX without
 * crossing a nested function boundary, or a PascalCase declarator
 * annotated `FC<...>` / `React.FC<...>`. Long form:
 * docs/react-native-rationale.md.
 */

// AST nodes cross plugin boundaries through the typed structural
// shape in ast-node.ts; this re-export keeps existing imports.
export type AstNode = TypedNode;

const FUNCTION_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
]);

export function isPascalCase(name: string): boolean {
  return /^[A-Z]/u.test(name);
}

/** Does this expression contain JSX, without crossing a function boundary? */
function containsJsx(node: TypedNode): boolean {
  if (node.type === 'JSXElement' || node.type === 'JSXFragment') return true;
  if (FUNCTION_TYPES.has(node.type)) return false;
  return childNodes(node).some(child => containsJsx(child));
}

/** Does a function node's own body return JSX? */
export function returnsJsx(fn: AstNode): boolean {
  if (!isAstNode(fn)) return false;
  const body = nodeChild(fn, 'body');
  if (body?.type !== 'BlockStatement') {
    return body ? containsJsx(body) : false;
  }
  // Only this function's own return statements count — a return
  // inside a nested function belongs to that function, so the
  // walk stops at nested function boundaries.
  const stack: TypedNode[] = [...childNodes(body)];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    if (node.type === 'ReturnStatement') {
      const argument = nodeChild(node, 'argument');
      if (argument && containsJsx(argument)) return true;
      continue;
    }
    if (FUNCTION_TYPES.has(node.type)) continue;
    stack.push(...childNodes(node));
  }
  return false;
}

/** The annotation's type name path, e.g. ['FC'] or ['React', 'FC']. */
export function annotationPath(annotation: AstNode): string[] | undefined {
  if (!isAstNode(annotation)) return undefined;
  const typeNode = nodeChild(annotation, 'typeAnnotation');
  if (typeNode?.type !== 'TSTypeReference') return undefined;
  const parts: string[] = [];
  let current = nodeChild(typeNode, 'typeName');
  while (current?.type === 'TSQualifiedName') {
    const right = nodeChild(current, 'right');
    const rightName = right ? stringProp(right, 'name') : undefined;
    if (rightName) parts.unshift(rightName);
    current = nodeChild(current, 'left');
  }
  if (current?.type === 'Identifier') {
    const name = stringProp(current, 'name');
    if (name) parts.unshift(name);
  }
  return parts.length > 0 ? parts : undefined;
}

export function isFcAnnotation(annotation: AstNode): boolean {
  const path = annotationPath(annotation);
  if (!path) return false;
  return (
    (path.length === 1 && path[0] === 'FC') ||
    (path.length === 2 && path[0] === 'React' && path[1] === 'FC')
  );
}

export function hasTypeParameters(fn: AstNode): boolean {
  if (!isAstNode(fn)) return false;
  return hasProp(fn, 'typeParameters') || hasProp(fn, 'typeParams');
}
