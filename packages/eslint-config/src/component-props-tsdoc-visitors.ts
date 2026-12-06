import {nodeChild, stringProp} from './ast-node.js';
import {
  checkFunction,
  checkType,
  freshFollow,
  isExported,
} from './component-props-tsdoc-checks.js';
import type {
  CheckerState,
  TsdocReportContext,
} from './component-props-tsdoc-checks.js';
import {typeArgumentsOf} from './component-props-tsdoc-helpers.js';
import type {
  TsdocSourceCode,
  TypeDecl,
} from './component-props-tsdoc-helpers.js';
import {
  addExportedSpecifiers,
  isFcAnnotation,
  isPascalCase,
  returnsJsx,
} from './react-component-detection.js';
import type {AstNode} from './react-component-detection.js';

/**
 * Visitors for the `component-props-tsdoc` rule, split out of
 * `component-props-tsdoc-plugin.ts` so no file or function
 * exceeds the max-lines limits (issue #98): collecting the
 * file's type declarations and exported names, and finding the
 * exported components whose props types the checks in
 * `component-props-tsdoc-checks.ts` then verify.
 */

export type PropsChecker = {
  collectProgram(node: AstNode): void;
  checkFunctionDeclaration(node: AstNode): void;
  checkDeclarator(node: AstNode): void;
};

function checkFunctionDeclaration(state: CheckerState, node: AstNode) {
  const id = nodeChild(node, 'id');
  const name = id ? stringProp(id, 'name') : undefined;
  if (!name || !isPascalCase(name)) return;
  if (!returnsJsx(node)) return;
  checkFunction(state, node, name, node);
}

function checkFcDeclarator(
  state: CheckerState,
  node: AstNode,
  name: string,
  annotation: AstNode,
): boolean {
  if (!isFcAnnotation(annotation)) return false;
  if (!isExported(state, node, name)) return true;
  const typeNode = annotation.typeAnnotation as AstNode;
  const propsType = typeArgumentsOf(typeNode)[0];
  if (propsType) checkType(state, propsType, name, freshFollow());
  return true;
}

function checkWrappedInit(
  state: CheckerState,
  node: AstNode,
  name: string,
  init: AstNode,
) {
  const wrapped = ((init.arguments ?? []) as AstNode[]).find(
    arg =>
      arg.type === 'ArrowFunctionExpression' ||
      arg.type === 'FunctionExpression',
  );
  if (!wrapped || !returnsJsx(wrapped)) return;
  checkFunction(state, wrapped, name, node);
}

function checkDeclarator(state: CheckerState, node: AstNode) {
  const {id, init} = node as unknown as {id: AstNode; init: AstNode | null};
  if (id.type !== 'Identifier' || !init) return;
  const name = id.name as string;
  if (!isPascalCase(name)) return;
  const annotation = id.typeAnnotation as AstNode | undefined;
  if (annotation && checkFcDeclarator(state, node, name, annotation)) return;
  if (
    init.type === 'ArrowFunctionExpression' ||
    init.type === 'FunctionExpression'
  ) {
    if (returnsJsx(init)) checkFunction(state, init, name, node);
  } else if (init.type === 'CallExpression') {
    checkWrappedInit(state, node, name, init);
  }
}

function registerTypeDecl(state: CheckerState, statement: AstNode) {
  const decl =
    statement.type === 'ExportNamedDeclaration' && statement.declaration
      ? (statement.declaration as AstNode)
      : statement;
  const declId = nodeChild(decl, 'id');
  const declName = declId ? stringProp(declId, 'name') : undefined;
  if (!declName) return;
  if (decl.type === 'TSTypeAliasDeclaration') {
    state.typeDecls.set(declName, {kind: 'alias', node: decl});
  } else if (decl.type === 'TSInterfaceDeclaration') {
    state.typeDecls.set(declName, {kind: 'interface', node: decl});
  }
}

function collectProgram(state: CheckerState, node: AstNode) {
  for (const statement of node.body as AstNode[]) {
    registerTypeDecl(state, statement);
    addExportedSpecifiers(statement, state.exportedNames);
  }
}

export function createPropsChecker(
  context: TsdocReportContext,
  sourceCode: TsdocSourceCode,
): PropsChecker {
  const state: CheckerState = {
    context,
    sourceCode,
    exportedNames: new Set<string>(),
    typeDecls: new Map<string, TypeDecl>(),
    reported: new Set<number>(),
  };
  return {
    collectProgram(node) {
      collectProgram(state, node);
    },
    checkFunctionDeclaration(node) {
      checkFunctionDeclaration(state, node);
    },
    checkDeclarator(node) {
      checkDeclarator(state, node);
    },
  };
}
