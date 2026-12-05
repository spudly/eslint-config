import type {AstNode as TypedNode} from './ast-node.js';
import {
  childNodes,
  hasProp,
  isAstNode,
  nodeChild,
  nodeChildren,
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

/**
 * Is this function node a React component under the shared
 * heuristic? Declarations are judged by their own name; arrows and
 * function expressions by the declarator they initialize — an
 * `FC`-annotated PascalCase declarator is a component whatever its
 * body returns, any other PascalCase declarator only when the
 * function's own body returns JSX.
 */
export function isComponentFunction(fn: AstNode): boolean {
  if (!isAstNode(fn)) return false;
  const parent = nodeChild(fn, 'parent');
  if (parent?.type === 'VariableDeclarator') {
    const id = nodeChild(parent, 'id');
    if (
      id?.type !== 'Identifier' ||
      !isPascalCase(stringProp(id, 'name') ?? '')
    ) {
      return false;
    }
    const annotation = nodeChild(id, 'typeAnnotation');
    if (annotation && isFcAnnotation(annotation)) return true;
    return returnsJsx(fn);
  }
  const id = nodeChild(fn, 'id');
  const name = id ? stringProp(id, 'name') : undefined;
  if (!name || !isPascalCase(name)) return false;
  return returnsJsx(fn);
}

/**
 * Whether a declaration is exported — directly, as the parent (or
 * grandparent, for a declarator inside its declaration) export
 * node, or through a specifier list collected by
 * `addExportedSpecifiers`.
 */
export function isExportedDeclaration(
  node: AstNode,
  name: string,
  exportedNames: ReadonlySet<string>,
): boolean {
  const parent = node.parent;
  const grandparent = parent?.parent;
  if (
    parent?.type === 'ExportNamedDeclaration' ||
    parent?.type === 'ExportDefaultDeclaration' ||
    grandparent?.type === 'ExportNamedDeclaration' ||
    grandparent?.type === 'ExportDefaultDeclaration'
  ) {
    return true;
  }
  return exportedNames.has(name);
}

/** Collect the local names a statement exports through a specifier list. */
export function addExportedSpecifiers(
  statement: AstNode,
  exportedNames: Set<string>,
): void {
  if (statement.type !== 'ExportNamedDeclaration') return;
  for (const specifier of nodeChildren(statement, 'specifiers')) {
    const local = nodeChild(specifier, 'local');
    const name = local ? stringProp(local, 'name') : undefined;
    if (name) exportedNames.add(name);
  }
}
