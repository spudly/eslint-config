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
  const {id} = node;
  if (source === 'react') {
    sets.reactObjects.add(id.name as string);
  } else {
    sets.shadowed.add(id.name as string);
    // `const Foo = require('./Foo')` is an imported component.
    if (source !== undefined && isPascalCase(id.name as string)) {
      sets.importedComponents.add(id.name as string);
    }
  }
  collectComponentDeclarator(sets, node);
}

function collectObjectDeclarator(
  sets: BindingSets,
  node: AstNode,
  source: string | undefined,
): void {
  const {id} = node;
  for (const prop of id.properties as AstNode[]) {
    if (prop.type !== 'Property') continue;
    const keyName =
      prop.key.type === 'Identifier'
        ? (prop.key.name as string)
        : (prop.key.value as string);
    const localName = prop.value.name as string | undefined;
    if (!localName) continue;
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
  const source = requireSource(node.init);
  if (node.id.type === 'Identifier') {
    collectIdentifierDeclarator(sets, node, source);
  } else if (node.id.type === 'ObjectPattern') {
    collectObjectDeclarator(sets, node, source);
  }
}

function collectFunctionOrClass(sets: BindingSets, statement: AstNode): void {
  if (statement.type === 'FunctionDeclaration' && statement.id) {
    const name = statement.id.name as string;
    sets.shadowed.add(name);
    if (isPascalCase(name) && returnsJsx(statement)) {
      sets.localComponents.add(name);
    }
  } else if (statement.type === 'ClassDeclaration' && statement.id) {
    // A class shadows the UMD global but is never a component.
    sets.shadowed.add(statement.id.name as string);
  }
}

function collectImportEquals(sets: BindingSets, statement: AstNode): void {
  if (
    statement.type !== 'TSImportEqualsDeclaration' ||
    statement.moduleReference?.type !== 'TSExternalModuleReference'
  ) {
    return;
  }
  const source = statement.moduleReference.expression.value;
  const name = statement.id.name as string;
  if (source === 'react') {
    sets.reactObjects.add(name);
  } else {
    sets.shadowed.add(name);
    if (isPascalCase(name)) sets.importedComponents.add(name);
  }
}

function collectStatement(sets: BindingSets, rawStatement: AstNode): void {
  // Unwrap exported declarations to the declaration they carry.
  const statement =
    (rawStatement.type === 'ExportNamedDeclaration' ||
      rawStatement.type === 'ExportDefaultDeclaration') &&
    rawStatement.declaration
      ? rawStatement.declaration
      : rawStatement;
  if (statement.type === 'ImportDeclaration') {
    collectFromImport(sets, statement);
  } else if (statement.type === 'VariableDeclaration') {
    for (const declarator of statement.declarations as AstNode[]) {
      collectFromDeclarator(sets, declarator);
    }
  } else {
    collectFunctionOrClass(sets, statement);
    collectImportEquals(sets, statement);
  }
}

export function collectBindings(sets: BindingSets, program: AstNode): void {
  for (const rawStatement of program.body as AstNode[]) {
    collectStatement(sets, rawStatement);
  }
}
