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
  if (calleeName(node.callee) === 'readdirSync') return true;
  if (
    node.callee.type === 'Identifier' &&
    enumeratorHelpers.has(node.callee.name as string)
  ) {
    return true;
  }
  return (node.arguments as AstNode[]).some(arg =>
    derivesFromReaddir(arg, variables, enumeratorHelpers, depth + 1),
  );
}

/** Whether an expression is (or is built from) a readdirSync result. */
export function derivesFromReaddir(
  node: AstNode,
  variables: Variables,
  enumeratorHelpers: Set<string>,
  depth = 0,
): boolean {
  if (!node || depth > 6) return false;
  if (node.type === 'CallExpression') {
    return derivesFromCall(node, variables, enumeratorHelpers, depth);
  }
  if (node.type === 'Identifier') {
    const init = variables.get(node.name as string);
    return init
      ? derivesFromReaddir(init, variables, enumeratorHelpers, depth + 1)
      : false;
  }
  if (node.type === 'MemberExpression') {
    return derivesFromReaddir(
      node.object,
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
  node: AstNode,
  out = new Set<string>(),
  depth = 0,
): Set<string> {
  if (!node || typeof node !== 'object' || depth > 8) return out;
  if (node.type === 'Identifier') out.add(node.name as string);
  for (const key of Object.keys(node as Record<string, unknown>)) {
    if (key === 'parent') continue;
    const value = (node as Record<string, unknown>)[key];
    if (Array.isArray(value)) {
      for (const child of value) identifiersIn(child, out, depth + 1);
    } else if (value && typeof value === 'object' && (value as AstNode).type) {
      identifiersIn(value, out, depth + 1);
    }
  }
  return out;
}
