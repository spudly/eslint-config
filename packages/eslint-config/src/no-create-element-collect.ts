import {nameProp, nodeChild, nodeChildren, stringProp} from './ast-node.js';
import {isPascalCase, returnsJsx} from './react-component-detection.js';
import {
  collectComponentDeclarator,
  collectFromImport,
} from './no-create-element-imports.js';
import type {AstNode, BindingSets} from './no-create-element-bindings.js';
import {requireSource} from './no-create-element-bindings.js';

/**
 * Top-level binding collection for `no-create-element`: runs on
 * the Program body before child visitors, so call order does
 * not matter. See docs/jsx-and-create-element-rationale.md.
 */

function collectIdentifierDeclarator(
  sets: BindingSets,
  node: AstNode,
  source: string | undefined,
): void {
  const id = nodeChild(node, 'id');
  const idName = id ? nameProp(id) : undefined;
  if (!idName) return;
  if (source === 'react') {
    sets.reactObjects.add(idName);
  } else {
    sets.shadowed.add(idName);
    // `const Foo = require('./Foo')` is an imported component.
    if (source !== undefined && isPascalCase(idName)) {
      sets.importedComponents.add(idName);
    }
  }
  collectComponentDeclarator(sets, node);
}

function collectObjectDeclarator(
  sets: BindingSets,
  node: AstNode,
  source: string | undefined,
): void {
  const id = nodeChild(node, 'id');
  if (!id) return;
  for (const prop of nodeChildren(id, 'properties')) {
    if (prop.type !== 'Property') continue;
    const key = nodeChild(prop, 'key');
    const value = nodeChild(prop, 'value');
    if (!key || !value) continue;
    const keyName =
      key.type === 'Identifier' ? nameProp(key) : stringProp(key, 'value');
    const localName = nameProp(value);
    if (!keyName || !localName) continue;
    if (source === 'react' && keyName === 'createElement') {
      sets.createElementFns.add(localName);
    } else if (source !== 'react') {
      sets.shadowed.add(localName);
      // `const {Foo} = require('./components')`.
      if (source !== undefined && isPascalCase(localName)) {
        sets.importedComponents.add(localName);
      }
    }
  }
}

function collectFromDeclarator(sets: BindingSets, node: AstNode): void {
  const source = requireSource(nodeChild(node, 'init'));
  const id = nodeChild(node, 'id');
  if (id?.type === 'Identifier') {
    collectIdentifierDeclarator(sets, node, source);
  } else if (id?.type === 'ObjectPattern') {
    collectObjectDeclarator(sets, node, source);
  }
}

function collectFunctionOrClass(sets: BindingSets, statement: AstNode): void {
  const id = nodeChild(statement, 'id');
  const name = id ? nameProp(id) : undefined;
  if (statement.type === 'FunctionDeclaration' && id && name) {
    sets.shadowed.add(name);
    if (isPascalCase(name) && returnsJsx(statement)) {
      sets.localComponents.add(name);
    }
  } else if (statement.type === 'ClassDeclaration' && id && name) {
    // A class shadows the UMD global but is never a component.
    sets.shadowed.add(name);
  }
}

function collectImportEquals(sets: BindingSets, statement: AstNode): void {
  if (statement.type !== 'TSImportEqualsDeclaration') return;
  const moduleRef = nodeChild(statement, 'moduleReference');
  if (moduleRef?.type !== 'TSExternalModuleReference') return;
  const expression = nodeChild(moduleRef, 'expression');
  const source = expression ? stringProp(expression, 'value') : undefined;
  const id = nodeChild(statement, 'id');
  const name = id ? nameProp(id) : undefined;
  if (!name) return;
  if (source === 'react') {
    sets.reactObjects.add(name);
  } else {
    sets.shadowed.add(name);
    if (isPascalCase(name)) sets.importedComponents.add(name);
  }
}

function collectStatement(sets: BindingSets, rawStatement: AstNode): void {
  // Unwrap exported declarations to the declaration they carry.
  const declaration = nodeChild(rawStatement, 'declaration');
  const statement =
    (rawStatement.type === 'ExportNamedDeclaration' ||
      rawStatement.type === 'ExportDefaultDeclaration') &&
    declaration
      ? declaration
      : rawStatement;
  if (statement.type === 'ImportDeclaration') {
    collectFromImport(sets, statement);
  } else if (statement.type === 'VariableDeclaration') {
    for (const declarator of nodeChildren(statement, 'declarations')) {
      collectFromDeclarator(sets, declarator);
    }
  } else {
    collectFunctionOrClass(sets, statement);
    collectImportEquals(sets, statement);
  }
}

export function collectBindings(sets: BindingSets, program: AstNode): void {
  for (const rawStatement of nodeChildren(program, 'body')) {
    collectStatement(sets, rawStatement);
  }
}
