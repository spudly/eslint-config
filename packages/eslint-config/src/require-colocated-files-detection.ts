import type {AstNode} from './ast-node.js';
import {childNodes, nodeChild, nodeChildren, stringProp} from './ast-node.js';
import {
  isComponentFunction,
  returnsJsx,
} from './react-component-detection.js';

/**
 * Single-file module classification for the
 * `require-colocated-files` rule (issue #144): whether a module
 * is pure type-only, a pure re-export barrel, or a component
 * module. All three judgements are syntactic and per file — the
 * same signals the design-system #1032 inventory used, applied
 * to the one module being linted.
 */

const TYPE_DECLARATIONS = new Set([
  'TSInterfaceDeclaration',
  'TSTypeAliasDeclaration',
  'TSDeclareFunction',
  'TSModuleDeclaration',
]);

function isTypeOnlyImport(statement: AstNode): boolean {
  if (stringProp(statement, 'importKind') === 'type') return true;
  const specifiers = nodeChildren(statement, 'specifiers');
  return (
    specifiers.length > 0 &&
    specifiers.every(
      specifier => stringProp(specifier, 'importKind') === 'type',
    )
  );
}

function isTypeOnlyStatement(statement: AstNode): boolean {
  if (TYPE_DECLARATIONS.has(statement.type)) return true;
  if (statement.type === 'ImportDeclaration') {
    return isTypeOnlyImport(statement);
  }
  if (
    statement.type === 'ExportNamedDeclaration' ||
    statement.type === 'ExportAllDeclaration'
  ) {
    if (stringProp(statement, 'exportKind') === 'type') return true;
    const declaration = nodeChild(statement, 'declaration');
    return declaration ? TYPE_DECLARATIONS.has(declaration.type) : false;
  }
  return false;
}

/** True when every statement in the module is type-only. */
export function isTypeOnlyModule(program: AstNode): boolean {
  const body = nodeChildren(program, 'body');
  return body.length > 0 && body.every(isTypeOnlyStatement);
}

function isReExportStatement(statement: AstNode): boolean {
  if (isTypeOnlyStatement(statement)) return true;
  if (statement.type === 'ExportAllDeclaration') return true;
  if (statement.type === 'ImportDeclaration') return true;
  if (statement.type === 'ExportNamedDeclaration') {
    // `export {x} from './y'` carries a source; `export {x}` with
    // no declaration of its own only forwards an imported (or
    // type) binding — a local value declaration in the body is
    // what would disqualify the module, and it is not this type.
    return nodeChild(statement, 'declaration') === undefined;
  }
  return false;
}

/** True when the module only forwards other modules' exports. */
export function isReExportModule(program: AstNode): boolean {
  const body = nodeChildren(program, 'body');
  return (
    body.length > 0 &&
    body.some(
      statement =>
        statement.type === 'ExportAllDeclaration' ||
        (statement.type === 'ExportNamedDeclaration' &&
          nodeChild(statement, 'declaration') === undefined),
    ) &&
    body.every(isReExportStatement)
  );
}

function isDefaultExportedComponent(statement: AstNode): boolean {
  if (statement.type !== 'ExportDefaultDeclaration') return false;
  const declaration = nodeChild(statement, 'declaration');
  if (!declaration) return false;
  return (
    (declaration.type === 'FunctionDeclaration' ||
      declaration.type === 'ArrowFunctionExpression' ||
      declaration.type === 'FunctionExpression') &&
    returnsJsx(declaration)
  );
}

/**
 * True when the module defines a component: a function that is
 * a component under the shared detection, or an anonymous
 * default-exported function returning JSX.
 */
export function isComponentModule(program: AstNode): boolean {
  const body = nodeChildren(program, 'body');
  if (body.some(isDefaultExportedComponent)) return true;
  const stack: AstNode[] = [...body];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    if (isComponentFunction(node)) return true;
    stack.push(...childNodes(node));
  }
  return false;
}
