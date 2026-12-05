import {
  isFcAnnotation,
  isPascalCase,
  returnsJsx,
} from './react-component-detection.js';
import type {AstNode} from './react-component-detection.js';

export type RuleOptions = {
  checkFileName?: boolean;
  exemptIndexFiles?: boolean;
  exemptStoryFiles?: boolean;
  exemptTestFiles?: boolean;
};

export type ExportedComponent = {
  /** The component's name, or undefined for an anonymous default export. */
  name?: string;
  node: AstNode;
};

const COMPONENT_BASE_CLASSES = new Set(['Component', 'PureComponent']);

function baseClassName(superClass: AstNode): string | undefined {
  if (!superClass) return undefined;
  if (superClass.type === 'Identifier') return superClass.name as string;
  if (superClass.type === 'MemberExpression') {
    return superClass.property?.name as string | undefined;
  }
  return undefined;
}

function isClassComponent(node: AstNode): boolean {
  const name = baseClassName(node.superClass);
  return name !== undefined && COMPONENT_BASE_CLASSES.has(name);
}

/** Does a call expression wrap a JSX-returning function (memo / forwardRef / HOC)? */
export function wrapsComponent(node: AstNode): boolean {
  if (node?.type !== 'CallExpression') return false;
  for (const argument of (node.arguments ?? []) as AstNode[]) {
    if (
      (argument?.type === 'ArrowFunctionExpression' ||
        argument?.type === 'FunctionExpression') &&
      returnsJsx(argument)
    ) {
      return true;
    }
  }
  return false;
}

function componentOfFunction(node: AstNode): {name?: string} | null {
  if (!node.id) return returnsJsx(node) ? {} : null;
  const name = node.id.name as string;
  if (!isPascalCase(name)) return null;
  return returnsJsx(node) ? {name} : null;
}

function componentOfClass(node: AstNode): {name?: string} | null {
  if (!isClassComponent(node)) return null;
  if (!node.id) return {};
  const name = node.id.name as string;
  return isPascalCase(name) ? {name} : null;
}

function componentOfVariable(node: AstNode): {name?: string} | null {
  const {id, init} = node as {id: AstNode; init: AstNode};
  if (id?.type !== 'Identifier' || !init) return null;
  const name = id.name as string;
  if (!isPascalCase(name)) return null;
  if (
    init.type === 'ArrowFunctionExpression' ||
    init.type === 'FunctionExpression'
  ) {
    const declared = id.typeAnnotation
      ? isFcAnnotation(id.typeAnnotation)
      : false;
    return declared || returnsJsx(init) ? {name} : null;
  }
  if (wrapsComponent(init)) return {name};
  return null;
}

/**
 * If a top-level definition (function/class declaration, or a
 * variable declarator) defines a component, return its name (or
 * undefined for an anonymous default-exported definition);
 * otherwise return null.
 */
export function componentOfDefinition(
  node: AstNode,
): {name?: string} | null | undefined {
  if (node.type === 'FunctionDeclaration') return componentOfFunction(node);
  if (
    node.type === 'ArrowFunctionExpression' ||
    node.type === 'FunctionExpression'
  ) {
    // A function used directly as a default export: an anonymous
    // component — counted, but with no name to check.
    return returnsJsx(node) ? {} : null;
  }
  if (node.type === 'ClassDeclaration') return componentOfClass(node);
  if (node.type === 'VariableDeclarator') return componentOfVariable(node);
  return null;
}

/** The linted file's base name without directory or extension, e.g. `GuestLead`. */
export function fileBaseName(filename: string): string | undefined {
  if (!filename || filename.startsWith('<')) return undefined;
  const base = filename.split(/[\\/]/u).at(-1) ?? '';
  const stripped = base.replace(/(?:\.[^.]+)+$/u, '');
  return stripped === '' ? undefined : stripped;
}

export function isTestFile(filename: string): boolean {
  return (
    /(?:^|[\\/])__tests__(?:[\\/]|$)/u.test(filename) ||
    /\.(?:test|spec)\.[^.]+$/u.test(filename)
  );
}

export function isStoryFile(filename: string): boolean {
  return /\.stories\.[^.]+$/u.test(filename);
}
