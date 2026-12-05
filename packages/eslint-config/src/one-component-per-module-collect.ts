import {componentOfDefinition} from './one-component-per-module-detection.js';
import type {ExportedComponent} from './one-component-per-module-detection.js';
import type {AstNode} from './react-component-detection.js';

export type Collector = {
  localComponents: Map<string, AstNode>;
  exported: ExportedComponent[];
  seen: Set<AstNode>;
};

export function createCollector(): Collector {
  return {localComponents: new Map(), exported: [], seen: new Set()};
}

export function recordComponent(collector: Collector, node: AstNode): void {
  if (collector.seen.has(node)) return;
  const component = componentOfDefinition(node);
  if (!component) return;
  collector.seen.add(node);
  collector.exported.push({node, name: component.name});
}

function recordLocal(collector: Collector, node: AstNode): void {
  const component = componentOfDefinition(node);
  if (component?.name) collector.localComponents.set(component.name, node);
}

function collectLocalStatement(collector: Collector, statement: AstNode): void {
  if (
    statement.type === 'FunctionDeclaration' ||
    statement.type === 'ClassDeclaration'
  ) {
    recordLocal(collector, statement);
    return;
  }
  if (statement.type === 'VariableDeclaration') {
    for (const declarator of statement.declarations as AstNode[]) {
      recordLocal(collector, declarator);
    }
  }
}

function recordNamedDeclaration(
  collector: Collector,
  declaration: AstNode,
): void {
  if (declaration.type === 'VariableDeclaration') {
    for (const declarator of declaration.declarations as AstNode[]) {
      recordComponent(collector, declarator);
    }
  } else {
    recordComponent(collector, declaration);
  }
}

function handleNamedExport(collector: Collector, statement: AstNode): void {
  // Re-exports (`export {Foo} from './Foo'`) define nothing here.
  if (statement.source) return;
  if (statement.declaration) {
    recordNamedDeclaration(collector, statement.declaration);
    return;
  }
  for (const specifier of (statement.specifiers ?? []) as AstNode[]) {
    if (specifier.type !== 'ExportSpecifier') continue;
    const localName = specifier.local?.name as string | undefined;
    if (!localName) continue;
    const definition = collector.localComponents.get(localName);
    if (definition) recordComponent(collector, definition);
  }
}

function handleDefaultExport(collector: Collector, statement: AstNode): void {
  const declaration = statement.declaration;
  if (declaration.type === 'Identifier') {
    const definition = collector.localComponents.get(
      declaration.name as string,
    );
    if (definition) recordComponent(collector, definition);
  } else {
    recordComponent(collector, declaration);
  }
}

/** Every exported component defined by a program, in source order. */
export function collectExported(program: AstNode): ExportedComponent[] {
  const collector = createCollector();
  for (const statement of program.body as AstNode[]) {
    collectLocalStatement(collector, statement);
    if (statement.type === 'ExportNamedDeclaration') {
      handleNamedExport(collector, statement);
    }
    if (statement.type === 'ExportDefaultDeclaration') {
      handleDefaultExport(collector, statement);
    }
  }
  return collector.exported;
}
