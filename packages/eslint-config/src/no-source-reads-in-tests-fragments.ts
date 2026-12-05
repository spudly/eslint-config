// AST nodes are handled structurally in the ported code, so this
// alias is intentionally `any` (same as the other local ports).
export type AstNode = any;

export type Variables = Map<string, AstNode>;

export function calleeName(callee: AstNode): string | undefined {
  if (callee.type === 'Identifier') return callee.name as string;
  if (
    callee.type === 'MemberExpression' &&
    callee.property.type === 'Identifier'
  ) {
    return callee.property.name as string;
  }
  return undefined;
}

function objectFragments(
  node: AstNode,
  variables: Variables,
  depth: number,
): string[] {
  return (node.properties as AstNode[]).flatMap(prop =>
    stringFragments(
      prop.type === 'Property' ? prop.value : prop,
      variables,
      depth + 1,
    ),
  );
}

function literalFragments(node: AstNode): string[] {
  return typeof node.value === 'string' ? [node.value as string] : [];
}

function templateFragments(node: AstNode): string[] {
  return (node.quasis as AstNode[])
    .map(quasi => (quasi.value.cooked ?? '') as string)
    .filter(Boolean);
}

function binaryFragments(
  node: AstNode,
  variables: Variables,
  depth: number,
): string[] {
  return [
    ...stringFragments(node.left, variables, depth + 1),
    ...stringFragments(node.right, variables, depth + 1),
  ];
}

function callFragments(
  node: AstNode,
  variables: Variables,
  depth: number,
): string[] {
  return (node.arguments as AstNode[]).flatMap(arg =>
    stringFragments(arg, variables, depth + 1),
  );
}

function identifierFragments(
  node: AstNode,
  variables: Variables,
  depth: number,
): string[] {
  const init = variables.get(node.name as string);
  return init ? stringFragments(init, variables, depth + 1) : [];
}

function arrayFragments(
  node: AstNode,
  variables: Variables,
  depth: number,
): string[] {
  return (node.elements as AstNode[]).flatMap(el =>
    stringFragments(el, variables, depth + 1),
  );
}

/** All statically known string fragments inside an expression. */
export function stringFragments(
  node: AstNode,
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
  if (node.type === 'MemberExpression')
    return stringFragments(node.object, variables, depth + 1);
  if (node.type === 'ArrayExpression')
    return arrayFragments(node, variables, depth);
  if (node.type === 'ObjectExpression')
    return objectFragments(node, variables, depth);
  if (node.type === 'SpreadElement')
    return stringFragments(node.argument, variables, depth + 1);
  return [];
}
