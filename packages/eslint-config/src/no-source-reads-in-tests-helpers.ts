import {childNodes, nameProp, nodeChild, nodeChildren} from './ast-node.js';
import {calleeName} from './no-source-reads-in-tests-fragments.js';
import type {AstNode, Variables} from './no-source-reads-in-tests-fragments.js';

export const READ_FUNCTIONS = new Set([
  'readFileSync',
  'readFile',
  'existsSync',
  'createReadStream',
  'readdirSync',
]);

const SOURCE_EXTENSION = /\.(?:ts|tsx|js|jsx|mts|cts|mjs|cjs)$/u;
const SOURCE_TEMPLATE_TAIL = /\.(?:ts|tsx|js|jsx|mts|cts|mjs|cjs)$/u;

function derivesFromCall(
  node: AstNode,
  variables: Variables,
  enumeratorHelpers: Set<string>,
  depth: number,
): boolean {
  const callee = nodeChild(node, 'callee');
  if (!callee) return false;
  if (calleeName(callee) === 'readdirSync') return true;
  if (
    callee.type === 'Identifier' &&
    enumeratorHelpers.has(nameProp(callee) ?? '')
  ) {
    return true;
  }
  return nodeChildren(node, 'arguments').some(arg =>
    derivesFromReaddir(arg, variables, enumeratorHelpers, depth + 1),
  );
}

/** Whether an expression is (or is built from) a readdirSync result. */
export function derivesFromReaddir(
  node: AstNode | undefined,
  variables: Variables,
  enumeratorHelpers: Set<string>,
  depth = 0,
): boolean {
  if (!node || depth > 6) return false;
  if (node.type === 'CallExpression') {
    return derivesFromCall(node, variables, enumeratorHelpers, depth);
  }
  if (node.type === 'Identifier') {
    const name = nameProp(node);
    const init = name ? variables.get(name) : undefined;
    return init
      ? derivesFromReaddir(init, variables, enumeratorHelpers, depth + 1)
      : false;
  }
  if (node.type === 'MemberExpression') {
    return derivesFromReaddir(
      nodeChild(node, 'object'),
      variables,
      enumeratorHelpers,
      depth + 1,
    );
  }
  return false;
}

export function isLegitTarget(fragments: string[]): boolean {
  return fragments.some(
    fragment =>
      fragment.endsWith('.d.ts') ||
      fragment === 'dist' ||
      fragment.includes('/dist/') ||
      fragment.startsWith('dist/'),
  );
}

export function isSourceTarget(fragments: string[]): boolean {
  return fragments.some(
    fragment =>
      SOURCE_EXTENSION.test(fragment) ||
      SOURCE_TEMPLATE_TAIL.test(fragment.trim()),
  );
}

export function sourceFragmentOf(fragments: string[]): string | undefined {
  return fragments.find(fragment => SOURCE_EXTENSION.test(fragment));
}

export function isSourceDirectory(fragments: string[]): boolean {
  return fragments.some(
    fragment =>
      fragment === 'src' ||
      fragment.endsWith('/src') ||
      fragment.startsWith('src/'),
  );
}

/** Every identifier name appearing anywhere under a node. */
export function identifiersIn(
  node: AstNode | undefined,
  out = new Set<string>(),
  depth = 0,
): Set<string> {
  if (!node || depth > 8) return out;
  if (node.type === 'Identifier') {
    const name = nameProp(node);
    if (name) out.add(name);
  }
  for (const child of childNodes(node)) {
    identifiersIn(child, out, depth + 1);
  }
  return out;
}
