import {isRequireStatement} from './jsx-no-literals-ast.js';
import type {AstNode} from './jsx-no-literals-config.js';
import type {VisitorContext} from './jsx-no-literals-visitors.js';

/**
 * Renamed-import tracking for `jsx-no-literals`: only wired in
 * when element overrides are configured, because override
 * matching needs imported names resolved to their source name.
 */

export function handleImportDeclaration(
  vctx: VisitorContext,
  node: AstNode,
): void {
  for (const specifier of node.specifiers as AstNode[]) {
    if (specifier.type !== 'ImportSpecifier') continue;
    vctx.renamedImportMap.set(
      (specifier.local || specifier.imported).name,
      specifier.imported.name,
    );
  }
}

function collectRenamedProperties(
  vctx: VisitorContext,
  declaration: AstNode,
): void {
  for (const property of declaration.id.properties as AstNode[]) {
    if (
      property.type === 'Property' &&
      property.key.type === 'Identifier' &&
      property.value.type === 'Identifier'
    ) {
      vctx.renamedImportMap.set(property.value.name, property.key.name);
    }
  }
}

export function handleVariableDeclaration(
  vctx: VisitorContext,
  node: AstNode,
): void {
  for (const declaration of node.declarations as AstNode[]) {
    if (
      declaration.type === 'VariableDeclarator' &&
      isRequireStatement(declaration.init) &&
      declaration.id.type === 'ObjectPattern'
    ) {
      collectRenamedProperties(vctx, declaration);
    }
  }
}
