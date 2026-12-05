import {
  isFcAnnotation,
  isPascalCase,
  returnsJsx,
} from './react-component-detection.js';
import type {AstNode, BindingSets} from './no-create-element-bindings.js';

/**
 * Import and component-declarator collection for
 * `no-create-element`; see
 * docs/jsx-and-create-element-rationale.md.
 */

/** Does a declarator's initializer define a component? */
export function collectComponentDeclarator(
  sets: BindingSets,
  node: AstNode,
): void {
  const {id, init} = node as {id: AstNode; init: AstNode};
  if (id?.type !== 'Identifier' || !init) return;
  const name = id.name as string;
  if (!isPascalCase(name)) return;
  if (
    init.type === 'ArrowFunctionExpression' ||
    init.type === 'FunctionExpression'
  ) {
    if (
      (id.typeAnnotation && isFcAnnotation(id.typeAnnotation)) ||
      returnsJsx(init)
    ) {
      sets.localComponents.add(name);
    }
    return;
  }
  if (init.type === 'CallExpression') {
    // A call wrapping a JSX-returning function, e.g. `memo(...)`.
    const wrapsComponent = (init.arguments as AstNode[]).some(
      argument =>
        (argument?.type === 'ArrowFunctionExpression' ||
          argument?.type === 'FunctionExpression') &&
        returnsJsx(argument),
    );
    if (wrapsComponent) sets.localComponents.add(name);
  }
}

export function collectFromImport(sets: BindingSets, node: AstNode): void {
  const fromReact = node.source.value === 'react';
  for (const specifier of node.specifiers as AstNode[]) {
    const local = specifier.local.name as string;
    if (!fromReact) {
      sets.shadowed.add(local);
      if (
        (specifier.type === 'ImportSpecifier' ||
          specifier.type === 'ImportDefaultSpecifier') &&
        isPascalCase(local)
      ) {
        sets.importedComponents.add(local);
      }
    } else if (
      specifier.type === 'ImportDefaultSpecifier' ||
      specifier.type === 'ImportNamespaceSpecifier'
    ) {
      sets.reactObjects.add(local);
    } else if (
      specifier.type === 'ImportSpecifier' &&
      (specifier.imported.name === 'createElement' ||
        specifier.imported.value === 'createElement')
    ) {
      sets.createElementFns.add(local);
    }
  }
}
