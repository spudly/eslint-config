import type {ESLint} from 'eslint';

import {
  isFcAnnotation,
  isPascalCase,
  returnsJsx,
} from './react-component-detection.js';
import type {AstNode} from './react-component-detection.js';

/**
 * The `one-component-per-module` plugin — a hand-written rule
 * for this package (issue #77). Stephen's directive (2026-12-04,
 * reviewing design-system PR #1006): "Each module should only
 * export one react component, and the react component should
 * have the same name as the module."
 *
 * What the rule flags:
 *
 * 1. A module that exports more than one React component
 *    (`multipleComponents`, reported on each exported component
 *    after the first).
 * 2. A module whose single exported component's name does not
 *    match the module's file base name (`fileNameMismatch`):
 *    `GuestLead` must live in `GuestLead.tsx` (extension and
 *    directory ignored, case-sensitive).
 *
 * What counts as an EXPORTED component (the rule has no type
 * information, so detection is the documented heuristic shared
 * with `component-declaration`, see
 * `src/react-component-detection.ts`):
 *
 * - a PascalCase function / arrow / function expression whose
 *   own body returns JSX, or a PascalCase declarator annotated
 *   `FC<...>` / `React.FC<...>`, that is exported — inline
 *   (`export const …`, `export function …`, `export default
 *   function …`), through a specifier list (`export {Name}`),
 *   or as a default export (`export default Name`);
 * - a PascalCase class extending `Component` / `PureComponent`
 *   (plain or `React.`-qualified) that is exported the same way;
 * - a PascalCase declarator whose initializer wraps a
 *   JSX-returning function in a call — `memo(...)`,
 *   `forwardRef(...)`, an HOC application — that is exported:
 *   exempt from the declaration-form rule (#76), but it is
 *   still an exported component here.
 *
 * Documented scope decisions:
 *
 * - ONLY EXPORTED components count. Non-exported helper
 *   components in the same module are fine — the directive is
 *   about the module's exported surface (a private helper is
 *   still checked for declaration form by #76's rule, just not
 *   counted here).
 * - RE-EXPORTS DO NOT COUNT: a specifier with a source
 *   (`export {Foo} from './Foo'`) or `export * from …` defines
 *   nothing in this module, so a barrel that only re-exports
 *   any number of components passes.
 * - BARREL / INDEX MODULES are exempt by default: a file whose
 *   base name is `index` cannot be named after a component, so
 *   both checks are skipped for it (option
 *   `exemptIndexFiles: false` turns this off — a defining
 *   `index` module is then counted, and its name checked
 *   against `index`, like any other file).
 * - TEST FILES are exempt by default: `*.test.*`, `*.spec.*`,
 *   and anything under a `__tests__/` directory (fixtures
 *   routinely define several throwaway components). Option
 *   `exemptTestFiles: false` turns this off.
 * - STORY FILES are exempt by default: `*.stories.*` files
 *   export a meta object plus many stories and routinely define
 *   local demo components. Option `exemptStoryFiles: false`
 *   turns this off.
 * - Modules that export NO component (utilities, hooks,
 *   constants) are untouched: there is no component to name
 *   the file after. Hooks (`useX`) are not components.
 * - ANONYMOUS default-exported components count toward the
 *   one-component limit (they are exported components), but
 *   the file-name check is skipped for them: there is no name
 *   to compare (the declaration-form rule exempts them too).
 * - The file-name check is skipped when ESLint gives the rule
 *   no real file name (stdin / `<input>` / `<text>`), and can
 *   be turned off entirely with `checkFileName: false` for
 *   consumers that want only the one-component limit.
 * - When a module exports several components, the file-name
 *   check applies to the FIRST exported component only — the
 *   extra components are already reported by
 *   `multipleComponents`.
 *
 * Wiring: folded into the shared `react` export (see
 * `src/one-component-per-module.ts`), at 'warn'.
 */

type RuleOptions = {
  checkFileName?: boolean;
  exemptIndexFiles?: boolean;
  exemptStoryFiles?: boolean;
  exemptTestFiles?: boolean;
};

type ExportedComponent = {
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
  const name = baseClassName(node.superClass as AstNode);
  return name !== undefined && COMPONENT_BASE_CLASSES.has(name);
}

/** Does a call expression wrap a JSX-returning function (memo / forwardRef / HOC)? */
function wrapsComponent(node: AstNode): boolean {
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

/**
 * If a top-level definition (function/class declaration, or a
 * variable declarator) defines a component, return its name (or
 * undefined for an anonymous default-exported definition);
 * otherwise return null.
 */
function componentOfDefinition(
  node: AstNode,
): {name?: string} | null | undefined {
  if (node.type === 'FunctionDeclaration') {
    if (!node.id) return returnsJsx(node) ? {} : null;
    const name = node.id.name as string;
    if (!isPascalCase(name)) return null;
    return returnsJsx(node) ? {name} : null;
  }
  if (
    node.type === 'ArrowFunctionExpression' ||
    node.type === 'FunctionExpression'
  ) {
    // A function used directly as a default export
    // (`export default () => <section />`): an anonymous
    // component — counted, but with no name to check.
    return returnsJsx(node) ? {} : null;
  }
  if (node.type === 'ClassDeclaration') {
    if (!isClassComponent(node)) return null;
    if (!node.id) return {};
    const name = node.id.name as string;
    return isPascalCase(name) ? {name} : null;
  }
  if (node.type === 'VariableDeclarator') {
    const {id, init} = node as {id: AstNode; init: AstNode};
    if (id?.type !== 'Identifier' || !init) return null;
    const name = id.name as string;
    if (!isPascalCase(name)) return null;
    if (
      init.type === 'ArrowFunctionExpression' ||
      init.type === 'FunctionExpression'
    ) {
      const declaredComponent = id.typeAnnotation
        ? isFcAnnotation(id.typeAnnotation as AstNode)
        : false;
      return declaredComponent || returnsJsx(init) ? {name} : null;
    }
    if (wrapsComponent(init)) return {name};
    return null;
  }
  return null;
}

/** The linted file's base name without directory or extension, e.g. `GuestLead`. */
function fileBaseName(filename: string): string | undefined {
  if (!filename || filename.startsWith('<')) return undefined;
  const base = filename.split(/[\\/]/u).at(-1) ?? '';
  const stripped = base.replace(/(?:\.[^.]+)+$/u, '');
  return stripped === '' ? undefined : stripped;
}

function isTestFile(filename: string): boolean {
  return (
    /(?:^|[\\/])__tests__(?:[\\/]|$)/u.test(filename) ||
    /\.(?:test|spec)\.[^.]+$/u.test(filename)
  );
}

function isStoryFile(filename: string): boolean {
  return /\.stories\.[^.]+$/u.test(filename);
}

const oneComponentPerModulePlugin: ESLint.Plugin = {
  rules: {
    'one-component-per-module': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            'A module exports at most one React component, and the module (file) is named after the component it exports.',
        },
        messages: {
          fileNameMismatch:
            "Component '{{name}}' must live in a module named after it — this file is '{{file}}'. Rename the file to '{{name}}' (keeping its extension) or rename the component.",
          multipleComponents:
            "Module exports more than one React component: '{{name}}' is exported in addition to '{{first}}'. Move '{{name}}' into its own module named after it.",
        },
        schema: [
          {
            type: 'object',
            properties: {
              checkFileName: {type: 'boolean'},
              exemptIndexFiles: {type: 'boolean'},
              exemptStoryFiles: {type: 'boolean'},
              exemptTestFiles: {type: 'boolean'},
            },
            additionalProperties: false,
          },
        ],
      },
      create(context) {
        const options = (context.options[0] ?? {}) as RuleOptions;
        const checkFileName = options.checkFileName ?? true;
        const exemptIndexFiles = options.exemptIndexFiles ?? true;
        const exemptStoryFiles = options.exemptStoryFiles ?? true;
        const exemptTestFiles = options.exemptTestFiles ?? true;

        const filename =
          (context as {filename?: string}).filename ??
          (context as {getFilename?: () => string}).getFilename?.() ??
          '';
        const baseName = fileBaseName(filename);

        // Exempt file categories end the rule before any work:
        // both checks are skipped for the whole module.
        if (exemptTestFiles && isTestFile(filename)) return {};
        if (exemptStoryFiles && isStoryFile(filename)) return {};
        if (exemptIndexFiles && baseName === 'index') return {};

        return {
          'Program:exit'(program: AstNode) {
            // Local component definitions by name, for resolving
            // `export {Name}` / `export default Name`.
            const localComponents = new Map<string, AstNode>();
            const exported: ExportedComponent[] = [];
            const seen = new Set<AstNode>();

            function record(node: AstNode) {
              if (seen.has(node)) return;
              const component = componentOfDefinition(node);
              if (!component) return;
              seen.add(node);
              exported.push({node, name: component.name});
            }

            for (const statement of program.body as AstNode[]) {
              if (
                statement.type === 'FunctionDeclaration' ||
                statement.type === 'ClassDeclaration'
              ) {
                const component = componentOfDefinition(statement);
                if (component?.name) {
                  localComponents.set(component.name, statement);
                }
                continue;
              }
              if (statement.type === 'VariableDeclaration') {
                for (const declarator of statement.declarations as AstNode[]) {
                  const component = componentOfDefinition(declarator);
                  if (component?.name) {
                    localComponents.set(component.name, declarator);
                  }
                }
                continue;
              }
              if (statement.type === 'ExportNamedDeclaration') {
                // Re-exports (`export {Foo} from './Foo'`) define
                // nothing here — barrel modules pass.
                if (statement.source) continue;
                if (statement.declaration) {
                  const declaration = statement.declaration as AstNode;
                  if (declaration.type === 'VariableDeclaration') {
                    for (const declarator of declaration.declarations as AstNode[]) {
                      record(declarator);
                    }
                  } else {
                    record(declaration);
                  }
                  continue;
                }
                for (const specifier of (statement.specifiers ??
                  []) as AstNode[]) {
                  if (specifier.type !== 'ExportSpecifier') continue;
                  const localName = specifier.local?.name as
                    | string
                    | undefined;
                  if (!localName) continue;
                  const definition = localComponents.get(localName);
                  if (definition) record(definition);
                }
                continue;
              }
              if (statement.type === 'ExportDefaultDeclaration') {
                const declaration = statement.declaration as AstNode;
                if (declaration.type === 'Identifier') {
                  const definition = localComponents.get(
                    declaration.name as string,
                  );
                  if (definition) record(definition);
                } else {
                  record(declaration);
                }
              }
            }

            if (exported.length === 0) return;
            const [first] = exported as [ExportedComponent];
            for (const extra of exported.slice(1)) {
              context.report({
                node: extra.node,
                messageId: 'multipleComponents',
                data: {
                  name: extra.name ?? '(anonymous default export)',
                  first: first.name ?? '(anonymous default export)',
                },
              });
            }
            if (!checkFileName || !baseName || !first.name) return;
            if (first.name !== baseName) {
              context.report({
                node: first.node,
                messageId: 'fileNameMismatch',
                data: {name: first.name, file: baseName},
              });
            }
          },
        };
      },
    },
  },
};

export default oneComponentPerModulePlugin;
