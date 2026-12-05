/**
 * Shared syntactic React-component detection for this package's
 * hand-written rules (`component-declaration`, issue #76,
 * `one-component-per-module`, issue #77, and
 * `max-lines-per-function`, issue #97). No rule here has type
 * information, so detection is a documented heuristic, shared here
 * so the two rules can never drift on what a component is:
 *
 * A component is a PascalCase-named function — declaration,
 * function expression, or arrow — whose own body returns JSX (a
 * JSX element or fragment, possibly inside a conditional/logical
 * expression in a `return` or as an arrow's expression body),
 * without crossing a nested function boundary. A PascalCase
 * declarator annotated `FC<...>` / `React.FC<...>` is a component
 * by declaration, whatever its initializer's body looks like.
 * PascalCase helpers that never return JSX (factories,
 * formatters) are not components, and neither are lowercase
 * functions.
 */

// AST nodes are handled structurally, as in the other local
// plugins, so this alias is intentionally `any`.
export type AstNode = any;

const FUNCTION_TYPES = new Set([
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunctionExpression',
]);

export function isPascalCase(name: string): boolean {
  return /^[A-Z]/u.test(name);
}

/** Does this expression contain JSX, without crossing a function boundary? */
function containsJsx(node: AstNode): boolean {
  if (!node || typeof node.type !== 'string') return false;
  if (node.type === 'JSXElement' || node.type === 'JSXFragment') return true;
  if (FUNCTION_TYPES.has(node.type as string)) return false;
  for (const key of Object.keys(node)) {
    if (key === 'parent') continue;
    const value = node[key] as AstNode;
    if (Array.isArray(value)) {
      if (value.some(item => containsJsx(item))) return true;
    } else if (value && typeof value.type === 'string') {
      if (containsJsx(value)) return true;
    }
  }
  return false;
}

/** Does a function node's own body return JSX? */
export function returnsJsx(fn: AstNode): boolean {
  if (fn.body?.type !== 'BlockStatement') {
    return containsJsx(fn.body);
  }
  // Only this function's own return statements count — a return
  // inside a nested function belongs to that function, so the
  // walk stops at nested function boundaries.
  const stack: AstNode[] = [...(fn.body.body as AstNode[])];
  while (stack.length > 0) {
    const node = stack.pop() as AstNode;
    if (!node || typeof node.type !== 'string') continue;
    if (node.type === 'ReturnStatement') {
      if (containsJsx(node.argument)) return true;
      continue;
    }
    if (FUNCTION_TYPES.has(node.type as string)) continue;
    for (const key of Object.keys(node)) {
      if (key === 'parent') continue;
      const value = node[key] as AstNode;
      if (Array.isArray(value)) stack.push(...value);
      else if (value && typeof value.type === 'string') stack.push(value);
    }
  }
  return false;
}

/** The annotation's type name path, e.g. ['FC'] or ['React', 'FC']. */
export function annotationPath(annotation: AstNode): string[] | undefined {
  const typeNode = annotation?.typeAnnotation as AstNode;
  if (typeNode?.type !== 'TSTypeReference') return undefined;
  const parts: string[] = [];
  let current = typeNode.typeName as AstNode;
  while (current?.type === 'TSQualifiedName') {
    parts.unshift(current.right.name as string);
    current = current.left as AstNode;
  }
  if (current?.type === 'Identifier') parts.unshift(current.name as string);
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

/**
 * Is this function node a React component under the shared
 * heuristic? Declarations are judged by their own name; arrows and
 * function expressions by the declarator they initialize — an
 * `FC`-annotated PascalCase declarator is a component whatever its
 * body returns, any other PascalCase declarator only when the
 * function's own body returns JSX.
 */
export function isComponentFunction(fn: AstNode): boolean {
  const parent = fn.parent as AstNode | undefined;
  if (parent?.type === 'VariableDeclarator') {
    const id = parent.id as AstNode;
    if (id?.type !== 'Identifier' || !isPascalCase(id.name as string)) {
      return false;
    }
    if (isFcAnnotation(id.typeAnnotation as AstNode)) return true;
    return returnsJsx(fn);
  }
  const name = fn.id?.name as string | undefined;
  if (!name || !isPascalCase(name)) return false;
  return returnsJsx(fn);
}

export function hasTypeParameters(fn: AstNode): boolean {
  return Boolean(fn.typeParameters ?? fn.typeParams);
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
  const parent = node.parent as AstNode;
  const grandparent = parent?.parent as AstNode | undefined;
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
  for (const specifier of (statement.specifiers ?? []) as AstNode[]) {
    const local = specifier.local?.name as string | undefined;
    if (local) exportedNames.add(local);
  }
}
