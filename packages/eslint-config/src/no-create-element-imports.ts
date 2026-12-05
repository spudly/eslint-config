import {nameProp, nodeChild, nodeChildren, stringProp} from './ast-node.js';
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
  const id = nodeChild(node, 'id');
  const init = nodeChild(node, 'init');
  if (id?.type !== 'Identifier' || !init) return;
  const name = nameProp(id);
  if (!name || !isPascalCase(name)) return;
  if (
    init.type === 'ArrowFunctionExpression' ||
    init.type === 'FunctionExpression'
  ) {
    const annotation = nodeChild(id, 'typeAnnotation');
    if ((annotation && isFcAnnotation(annotation)) || returnsJsx(init)) {
      sets.localComponents.add(name);
    }
    return;
  }
  if (init.type === 'CallExpression') {
    // A call wrapping a JSX-returning function, e.g. `memo(...)`.
    const wrapsComponent = nodeChildren(init, 'arguments').some(
      argument =>
        (argument.type === 'ArrowFunctionExpression' ||
          argument.type === 'FunctionExpression') &&
        returnsJsx(argument),
    );
    if (wrapsComponent) sets.localComponents.add(name);
  }
}

type ImportSpecifierSets = BindingSets;

function collectNonReactSpecifier(
  sets: ImportSpecifierSets,
  specifier: AstNode,
  local: string,
): void {
  sets.shadowed.add(local);
  if (
    (specifier.type === 'ImportSpecifier' ||
      specifier.type === 'ImportDefaultSpecifier') &&
    isPascalCase(local)
  ) {
    sets.importedComponents.add(local);
  }
}

function collectReactSpecifier(
  sets: ImportSpecifierSets,
  specifier: AstNode,
  local: string,
): void {
  if (
    specifier.type === 'ImportDefaultSpecifier' ||
    specifier.type === 'ImportNamespaceSpecifier'
  ) {
    sets.reactObjects.add(local);
    return;
  }
  if (specifier.type !== 'ImportSpecifier') return;
  const imported = nodeChild(specifier, 'imported');
  if (
    imported &&
    (nameProp(imported) === 'createElement' ||
      stringProp(imported, 'value') === 'createElement')
  ) {
    sets.createElementFns.add(local);
  }
}

export function collectFromImport(sets: BindingSets, node: AstNode): void {
  const source = nodeChild(node, 'source');
  const fromReact = source ? stringProp(source, 'value') === 'react' : false;
  for (const specifier of nodeChildren(node, 'specifiers')) {
    const localNode = nodeChild(specifier, 'local');
    const local = localNode ? nameProp(localNode) : undefined;
    if (!local) continue;
    if (fromReact) {
      collectReactSpecifier(sets, specifier, local);
    } else {
      collectNonReactSpecifier(sets, specifier, local);
    }
  }
}
