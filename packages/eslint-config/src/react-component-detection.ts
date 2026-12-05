/**
 * Shared syntactic component detection for the hand-written rules
 * (issues #76/#77), shared so they cannot drift on what a component
 * is: a PascalCase function whose own body returns JSX without
 * crossing a nested function boundary, or a PascalCase declarator
 * annotated `FC<...>` / `React.FC<...>`. Long form:
 * docs/react-native-rationale.md.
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
    const value = node[key];
    if (Array.isArray(value)) {
      if (value.some(item => containsJsx(item))) return true;
    } else if (value && typeof value.type === 'string' && containsJsx(value))
      return true;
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
    const node = stack.pop();
    if (!node || typeof node.type !== 'string') continue;
    if (node.type === 'ReturnStatement') {
      if (containsJsx(node.argument)) return true;
      continue;
    }
    if (FUNCTION_TYPES.has(node.type as string)) continue;
    for (const key of Object.keys(node)) {
      if (key === 'parent') continue;
      const value = node[key];
      if (Array.isArray(value)) stack.push(...value);
      else if (value && typeof value.type === 'string') stack.push(value);
    }
  }
  return false;
}

/** The annotation's type name path, e.g. ['FC'] or ['React', 'FC']. */
export function annotationPath(annotation: AstNode): string[] | undefined {
  const typeNode = annotation?.typeAnnotation;
  if (typeNode?.type !== 'TSTypeReference') return undefined;
  const parts: string[] = [];
  let current = typeNode.typeName;
  while (current?.type === 'TSQualifiedName') {
    parts.unshift(current.right.name as string);
    current = current.left;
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

export function hasTypeParameters(fn: AstNode): boolean {
  return Boolean(fn.typeParameters ?? fn.typeParams);
}
