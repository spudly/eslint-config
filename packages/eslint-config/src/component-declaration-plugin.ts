import type {ESLint} from 'eslint';

import {
  annotationPath,
  hasTypeParameters,
  isFcAnnotation,
  isPascalCase,
  returnsJsx,
} from './react-component-detection.js';
import type {AstNode} from './react-component-detection.js';

/**
 * The `component-declaration` plugin — a hand-written rule for
 * this package (issue #76). Stephen's directive (2026-12-04,
 * reviewing design-system PR #1006): React function components
 * are declared in exactly this form:
 *
 * ```tsx
 * export const GuestLead: FC<GuestLeadProps> = ({...}) => {...};
 * ```
 *
 * — a `const` declaration, an arrow function, and an
 * `FC<Props>` annotation. No `function` declarations for
 * components, and no untyped arrow components.
 *
 * What counts as a component (the rule has no type information,
 * so detection is a documented heuristic): a PascalCase-named
 * function — declaration, function expression, or arrow — whose
 * own body returns JSX (a JSX element or fragment, possibly
 * inside a conditional/logical expression in a `return` or as an
 * arrow's expression body), without crossing a nested function
 * boundary. A PascalCase declarator annotated `FC<...>` /
 * `React.FC<...>` is a component by declaration, whatever its
 * initializer's body looks like. PascalCase helpers that never
 * return JSX (factories, formatters) are not components and are
 * left alone, as are lowercase functions.
 *
 * What the rule flags:
 *
 * 1. `function` declarations / function expressions for
 *    components (`functionDeclaration`).
 * 2. Arrow components with no type annotation at all
 *    (`missingFc`).
 * 3. Arrow components annotated with something other than `FC`
 *    / `React.FC` (`notFc`).
 *
 * Documented scope decisions:
 *
 * - NON-EXPORTED HELPER COMPONENTS are checked by default: a
 *   private helper component is still a component, and the form
 *   applies to it. A consumer that wants only its exported
 *   surface checked sets the `onlyExported` option.
 * - GENERIC COMPONENTS are exempt entirely: a component with
 *   its own type parameters (`const List = <T,>(...) => ...`,
 *   `function List<T>(...)`) cannot be annotated `FC<Props>`
 *   without losing its type parameter — `FC` has no slot for
 *   the component's own generics — so generic components are a
 *   documented out-of-scope case, whatever declaration form
 *   they use.
 * - CALL-WRAPPED COMPONENTS are exempt: a declarator whose
 *   initializer is a call expression (`memo(...)`,
 *   `forwardRef(...)`, an HOC application) is not a plain arrow
 *   declaration, and wrapping changes what an `FC` annotation
 *   would mean; those stay with the wrapper's own typing.
 * - ANONYMOUS components (a default-exported arrow with no
 *   name) cannot carry the named `const` form and are exempt.
 * - CLASS components are out of scope (this project's code
 *   style has no classes).
 *
 * Wiring: folded into the shared `react` export (see
 * `src/component-declaration.ts`), at 'warn'.
 */

const componentDeclarationPlugin: ESLint.Plugin = {
  rules: {
    'component-declaration': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            'React function components must be const arrow functions typed with FC<Props>: no function declarations for components, no untyped arrow components.',
        },
        messages: {
          functionDeclaration:
            "Component '{{name}}' must be a const arrow function typed with FC<Props> — do not declare components with 'function'. Write: export const {{name}}: FC<{{name}}Props> = (props) => { ... };",
          missingFc:
            "Component '{{name}}' must be typed with FC<Props> — an untyped arrow component is not allowed. Write: export const {{name}}: FC<{{name}}Props> = (props) => { ... };",
          notFc:
            "Component '{{name}}' must be typed with FC<Props>, not '{{annotation}}'. Write: export const {{name}}: FC<{{name}}Props> = (props) => { ... };",
        },
        schema: [
          {
            type: 'object',
            properties: {
              onlyExported: {type: 'boolean'},
            },
            additionalProperties: false,
          },
        ],
      },
      create(context) {
        const options = (context.options[0] ?? {}) as {onlyExported?: boolean};
        const onlyExported = options.onlyExported ?? false;

        // Names exported through a specifier list
        // (`const X = ...; export {X}`), collected at Program so
        // declaration order does not matter for `onlyExported`.
        const exportedNames = new Set<string>();

        function isExported(node: AstNode, name: string): boolean {
          // A function declaration's parent is the export node
          // itself; a variable declarator's parent is its
          // VariableDeclaration, whose parent is the export node.
          const parent = node.parent as AstNode;
          const grandparent = parent?.parent as AstNode | undefined;
          if (
            parent?.type === 'ExportNamedDeclaration' ||
            parent?.type === 'ExportDefaultDeclaration' ||
            grandparent?.type === 'ExportNamedDeclaration' ||
            grandparent?.type === 'ExportDefaultDeclaration'
          ) {
            return true;
          }
          return exportedNames.has(name);
        }

        function checkFunctionDeclaration(node: AstNode) {
          const name = node.id?.name as string | undefined;
          if (!name || !isPascalCase(name)) return;
          if (hasTypeParameters(node)) return; // generic: exempt
          if (!returnsJsx(node)) return;
          if (onlyExported && !isExported(node, name)) return;
          context.report({
            node,
            messageId: 'functionDeclaration',
            data: {name},
          });
        }

        function checkDeclarator(node: AstNode) {
          const {id, init} = node as {id: AstNode; init: AstNode};
          if (id?.type !== 'Identifier' || !init) return;
          const name = id.name as string;
          if (!isPascalCase(name)) return;
          const annotation = id.typeAnnotation as AstNode | undefined;

          if (init.type === 'FunctionExpression') {
            if (hasTypeParameters(init)) return; // generic: exempt
            if (!returnsJsx(init)) return;
            if (onlyExported && !isExported(node, name)) return;
            context.report({
              node,
              messageId: 'functionDeclaration',
              data: {name},
            });
            return;
          }
          if (init.type !== 'ArrowFunctionExpression') {
            // Call-wrapped (memo / forwardRef / HOC) and every
            // other initializer shape: exempt by scope decision.
            return;
          }
          if (hasTypeParameters(init)) return; // generic: exempt
          // An FC-annotated declarator is a component by
          // declaration; any other arrow declarator must return
          // JSX in its own body to count as a component.
          const declaredComponent = annotation
            ? isFcAnnotation(annotation)
            : false;
          if (!declaredComponent && !returnsJsx(init)) return;
          if (onlyExported && !isExported(node, name)) return;
          if (!annotation) {
            context.report({node, messageId: 'missingFc', data: {name}});
          } else if (!isFcAnnotation(annotation)) {
            const path = annotationPath(annotation);
            context.report({
              node,
              messageId: 'notFc',
              data: {name, annotation: path ? path.join('.') : 'unknown'},
            });
          }
        }

        return {
          Program(node: AstNode) {
            for (const statement of node.body as AstNode[]) {
              if (statement.type !== 'ExportNamedDeclaration') continue;
              for (const specifier of (statement.specifiers ??
                []) as AstNode[]) {
                const local = specifier.local?.name as string | undefined;
                if (local) exportedNames.add(local);
              }
            }
          },
          FunctionDeclaration: checkFunctionDeclaration,
          VariableDeclarator: checkDeclarator,
        };
      },
    },
  },
};

export default componentDeclarationPlugin;
