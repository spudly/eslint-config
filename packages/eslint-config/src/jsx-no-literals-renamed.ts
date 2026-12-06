import type {AstNode} from './ast-node.js';
import {nodeChild, nodeChildren, stringProp} from './ast-node.js';
import {isRequireStatement} from './jsx-no-literals-ast.js';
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
  for (const specifier of nodeChildren(node, 'specifiers')) {
    if (specifier.type !== 'ImportSpecifier') continue;
    const imported = nodeChild(specifier, 'imported');
    const local = nodeChild(specifier, 'local') ?? imported;
    const importedName = imported ? stringProp(imported, 'name') : undefined;
    const localName = local ? stringProp(local, 'name') : undefined;
    if (localName && importedName) {
      vctx.renamedImportMap.set(localName, importedName);
    }
  }
}

function collectRenamedProperties(
  vctx: VisitorContext,
  declaration: AstNode,
): void {
  const id = nodeChild(declaration, 'id');
  if (!id) return;
  for (const property of nodeChildren(id, 'properties')) {
    if (property.type !== 'Property') continue;
    const key = nodeChild(property, 'key');
    const value = nodeChild(property, 'value');
    if (key?.type !== 'Identifier' || value?.type !== 'Identifier') continue;
    const keyName = stringProp(key, 'name');
    const valueName = stringProp(value, 'name');
    if (keyName && valueName) {
      vctx.renamedImportMap.set(valueName, keyName);
    }
  }
}

export function handleVariableDeclaration(
  vctx: VisitorContext,
  node: AstNode,
): void {
  for (const declaration of nodeChildren(node, 'declarations')) {
    if (declaration.type !== 'VariableDeclarator') continue;
    const init = nodeChild(declaration, 'init');
    const id = nodeChild(declaration, 'id');
    if (init && isRequireStatement(init) && id?.type === 'ObjectPattern') {
      collectRenamedProperties(vctx, declaration);
    }
  }
}
