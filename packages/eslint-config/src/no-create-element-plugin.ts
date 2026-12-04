import type {ESLint} from 'eslint';

/**
 * The `no-create-element` plugin — a hand-written rule for this
 * package (issue #75). Stephen's directive (2026-12-04, reviewing
 * design-system PR #1006): component code is written in JSX, not
 * assembled with `React.createElement` / `createElement` calls.
 *
 * What the rule flags — calls that build a React element without
 * JSX, where the callee provably resolves to React's
 * `createElement`:
 *
 * 1. Member calls on a binding of the `react` module: the default
 *    or namespace import (`import React from 'react'`,
 *    `import * as React from 'react'`), a CommonJS
 *    `const React = require('react')`, or a TypeScript
 *    `import React = require('react')` — including the computed
 *    form `React['createElement'](...)`.
 * 2. Bare calls to a local name bound to React's `createElement`:
 *    a named import (`import {createElement} from 'react'`,
 *    including an alias such as `createElement as ce`) or a
 *    destructured require
 *    (`const {createElement} = require('react')`).
 * 3. `React.createElement(...)` with no local `React` binding at
 *    all (the UMD-global shape) — UNLESS a local declaration or a
 *    function parameter shadows the name `React`, in which case
 *    the reference is not provably React's and is left alone.
 *
 * What the rule deliberately does NOT flag (false-positive
 * guards): bare `createElement(...)` calls that are not imported
 * from `react` (another library's factory, a local helper),
 * member calls on any other object (`document.createElement`,
 * a renderer's `createElement`), and `cloneElement` or other
 * React members — only element creation is in scope.
 *
 * Carve-outs live in the rule's OPTIONS, never in hard-coded
 * paths (issue #75):
 *
 * - `allowFiles`: glob patterns matched against the linted
 *   file's path; matching files are exempt entirely. This is
 *   where a consumer exempts the places that legitimately cannot
 *   be JSX (test utilities, non-component render helpers).
 * - `allowFunctions`: names of functions in which element
 *   creation is allowed; a call with any enclosing function of
 *   one of these names is exempt (a named render helper that
 *   cannot be expressed in JSX).
 *
 * Wiring: folded into the shared `react` export (see
 * `src/no-create-element.ts`), at 'warn'.
 */

// AST nodes are handled structurally, as in the other local
// plugins, so this alias is intentionally `any`.
type AstNode = any;

type RuleOptions = {
  allowFiles?: string[];
  allowFunctions?: string[];
};

/** Convert a small glob (`**`, `*`, `?`) into an anchored RegExp. */
function globToRegExp(glob: string): RegExp {
  let pattern = '';
  for (let i = 0; i < glob.length; i++) {
    const char = glob[i] as string;
    if (char === '*') {
      if (glob[i + 1] === '*') {
        // `**/` matches any number of leading segments (or none);
        // a bare `**` matches across separators.
        pattern += glob[i + 2] === '/' ? '(?:.*/)?' : '.*';
        i += glob[i + 2] === '/' ? 2 : 1;
      } else {
        pattern += '[^/]*';
      }
    } else if (char === '?') {
      pattern += '[^/]';
    } else {
      pattern += char.replaceAll(/[.+^${}()|[\]\\]/gu, '\\$&');
    }
  }
  return new RegExp(`^${pattern}$`, 'u');
}

/** The module source of a static require() call, if it is one. */
function requireSource(node: AstNode): string | undefined {
  if (
    node?.type === 'CallExpression' &&
    node.callee.type === 'Identifier' &&
    node.callee.name === 'require' &&
    node.arguments[0]?.type === 'Literal'
  ) {
    return node.arguments[0].value as string;
  }
  return undefined;
}

/** The property name a member expression accesses, if static. */
function memberPropertyName(node: AstNode): string | undefined {
  if (node.computed) {
    return node.property.type === 'Literal'
      ? (node.property.value as string)
      : undefined;
  }
  return node.property.type === 'Identifier'
    ? (node.property.name as string)
    : undefined;
}

const noCreateElementPlugin: ESLint.Plugin = {
  rules: {
    'no-create-element': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            'Component code must be written in JSX: do not build React elements with React.createElement / createElement calls.',
        },
        messages: {
          createElement:
            "Do not build React elements with '{{name}}' — write the element in JSX instead. If this call site legitimately cannot be JSX, exempt it through the rule's allowFiles / allowFunctions options.",
        },
        schema: [
          {
            type: 'object',
            properties: {
              allowFiles: {type: 'array', items: {type: 'string'}},
              allowFunctions: {type: 'array', items: {type: 'string'}},
            },
            additionalProperties: false,
          },
        ],
      },
      create(context) {
        const options = (context.options[0] ?? {}) as RuleOptions;
        const allowFiles = options.allowFiles ?? [];
        if (allowFiles.length > 0) {
          const filename = context.physicalFilename.replaceAll('\\', '/');
          // The physical filename is absolute, so a pattern that
          // does not start with `**` is also tried anchored at any
          // path-segment boundary (`src/test-utils.tsx` matches
          // `/repo/src/test-utils.tsx`).
          const patterns = allowFiles.flatMap(glob =>
            glob.startsWith('**') ? [glob] : [glob, `**/${glob}`],
          );
          if (patterns.some(glob => globToRegExp(glob).test(filename))) {
            return {};
          }
        }
        const allowFunctions = new Set(options.allowFunctions ?? []);

        // Local names provably bound to the `react` module object
        // (default / namespace import, require, import-equals) and
        // to React's `createElement` (named import, destructured
        // require). Collected from the Program body before any
        // child visitor runs, so call order does not matter.
        const reactObjects = new Set<string>();
        const createElementFns = new Set<string>();
        // Names declared locally from anything OTHER than `react`:
        // such a declaration shadows the UMD-global fallback.
        const shadowed = new Set<string>();

        function collectFromImport(node: AstNode) {
          const fromReact = node.source.value === 'react';
          for (const specifier of node.specifiers as AstNode[]) {
            const local = specifier.local.name as string;
            if (!fromReact) {
              shadowed.add(local);
            } else if (
              specifier.type === 'ImportDefaultSpecifier' ||
              specifier.type === 'ImportNamespaceSpecifier'
            ) {
              reactObjects.add(local);
            } else if (
              specifier.type === 'ImportSpecifier' &&
              (specifier.imported.name === 'createElement' ||
                specifier.imported.value === 'createElement')
            ) {
              createElementFns.add(local);
            }
          }
        }

        function collectFromDeclarator(node: AstNode) {
          const source = requireSource(node.init);
          const {id} = node;
          if (id.type === 'Identifier') {
            if (source === 'react') reactObjects.add(id.name as string);
            else shadowed.add(id.name as string);
            return;
          }
          if (id.type === 'ObjectPattern') {
            for (const prop of id.properties as AstNode[]) {
              if (prop.type !== 'Property') continue;
              const keyName =
                prop.key.type === 'Identifier'
                  ? (prop.key.name as string)
                  : (prop.key.value as string);
              const localName = prop.value.name as string | undefined;
              if (!localName) continue;
              if (source === 'react' && keyName === 'createElement') {
                createElementFns.add(localName);
              } else if (source !== 'react') {
                shadowed.add(localName);
              }
            }
          }
        }

        function collectBindings(program: AstNode) {
          for (const statement of program.body as AstNode[]) {
            if (statement.type === 'ImportDeclaration') {
              collectFromImport(statement);
            } else if (statement.type === 'VariableDeclaration') {
              for (const declarator of statement.declarations as AstNode[]) {
                collectFromDeclarator(declarator);
              }
            } else if (
              statement.type === 'FunctionDeclaration' &&
              statement.id
            ) {
              shadowed.add(statement.id.name as string);
            } else if (
              statement.type === 'TSImportEqualsDeclaration' &&
              statement.moduleReference?.type === 'TSExternalModuleReference'
            ) {
              const source = statement.moduleReference.expression.value;
              if (source === 'react') {
                reactObjects.add(statement.id.name as string);
              } else {
                shadowed.add(statement.id.name as string);
              }
            }
          }
        }

        // Enclosing function names and parameter names, for the
        // allowFunctions carve-out and the parameter-shadow guard.
        const functionStack: {name?: string; params: Set<string>}[] = [];
        function pushFunction(node: AstNode) {
          const parent = node.parent as AstNode;
          const name =
            (node.id?.name as string | undefined) ??
            (parent?.type === 'VariableDeclarator' &&
            parent.id.type === 'Identifier'
              ? (parent.id.name as string)
              : undefined) ??
            (parent?.type === 'Property' && parent.key.type === 'Identifier'
              ? (parent.key.name as string)
              : undefined);
          functionStack.push({
            name,
            params: new Set(
              (node.params as AstNode[])
                .filter(p => p.type === 'Identifier')
                .map(p => p.name as string),
            ),
          });
        }
        const inAllowedFunction = () =>
          functionStack.some(
            frame => frame.name && allowFunctions.has(frame.name),
          );
        const paramShadowed = (name: string) =>
          functionStack.some(frame => frame.params.has(name));

        return {
          'Program': collectBindings,
          'FunctionDeclaration': pushFunction,
          'FunctionDeclaration:exit'() {
            functionStack.pop();
          },
          'FunctionExpression': pushFunction,
          'FunctionExpression:exit'() {
            functionStack.pop();
          },
          'ArrowFunctionExpression': pushFunction,
          'ArrowFunctionExpression:exit'() {
            functionStack.pop();
          },
          'CallExpression'(node: AstNode) {
            if (inAllowedFunction()) return;
            const {callee} = node;
            if (callee.type === 'Identifier') {
              if (
                createElementFns.has(callee.name as string) &&
                !paramShadowed(callee.name as string)
              ) {
                context.report({
                  node,
                  messageId: 'createElement',
                  data: {name: callee.name as string},
                });
              }
              return;
            }
            if (
              callee.type === 'MemberExpression' &&
              memberPropertyName(callee) === 'createElement' &&
              callee.object.type === 'Identifier'
            ) {
              const objectName = callee.object.name as string;
              if (paramShadowed(objectName)) return;
              const isReactObject = reactObjects.has(objectName);
              const isGlobalReact =
                objectName === 'React' &&
                !reactObjects.has(objectName) &&
                !shadowed.has(objectName);
              if (isReactObject || isGlobalReact) {
                context.report({
                  node,
                  messageId: 'createElement',
                  data: {name: `${objectName}.createElement`},
                });
              }
            }
          },
        };
      },
    },
  },
};

export default noCreateElementPlugin;
