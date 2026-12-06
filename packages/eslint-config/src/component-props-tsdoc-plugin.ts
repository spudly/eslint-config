import type {ESLint} from 'eslint';

import {createPropsChecker} from './component-props-tsdoc-visitors.js';
import type {TsdocSourceCode} from './component-props-tsdoc-helpers.js';
import type {AstNode} from './react-component-detection.js';

/**
 * The `component-props-tsdoc` plugin — a hand-written rule for
 * this package (issue #95). Every property of an exported React
 * component's props type must carry a TSDoc block comment with a
 * non-empty description, so the design system's component API
 * surface is documented where it is declared.
 *
 * What counts as an EXPORTED component (syntactic detection
 * shared with `component-declaration`, see
 * `src/react-component-detection.ts`): an exported PascalCase
 * function / arrow / function expression whose own body returns
 * JSX, an exported PascalCase declarator annotated `FC<...>` /
 * `React.FC<...>`, or an exported PascalCase declarator wrapping
 * such a function in a call (`memo(...)`, `forwardRef(...)`).
 * Export is inline or through a specifier list (`export {Name}`).
 *
 * The props type is resolved syntactically, in this file only:
 *
 * - an `FC<Props>` annotation's type argument;
 * - otherwise the component function's first parameter's type
 *   annotation (the parameter may be destructured).
 *
 * The resolved type may be a named type alias or interface
 * declared in the same file, an inline object type, or an
 * intersection of those. Every `TSPropertySignature` declared
 * directly in it is checked. Documented scope decisions:
 *
 * - INHERITED PROPERTIES are not re-flagged: members arriving
 *   through an interface `extends` clause or an intersection's
 *   named-type member are checked where they are declared (in
 *   their own file, against their own component), never at each
 *   consumer. An imported props type is likewise left to its
 *   own module — the rule has no type information and does not
 *   follow imports.
 * - A TSDoc comment is a `/** ... *\/` block comment directly
 *   preceding the property. Its description is the text before
 *   the first block tag (`@...`): an empty comment, or one whose
 *   content is only tags, does not satisfy the rule.
 * - Index signatures and method signatures are not props in the
 *   documented sense and are skipped; generic components are
 *   still checked when their props type resolves syntactically
 *   (unlike `component-declaration`, nothing here depends on
 *   the `FC` form expressing the component's own generics).
 *
 * Wiring: folded into the shared `react` export (see
 * `src/component-props-tsdoc.ts`), at 'warn'.
 */

const componentPropsTsdocPlugin: ESLint.Plugin = {
  rules: {
    'component-props-tsdoc': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            "Every property of an exported React component's props type must have a TSDoc comment with a non-empty description.",
        },
        messages: {
          missingDescription:
            "Prop '{{prop}}' of component '{{component}}' has no TSDoc description. Add a /** ... */ comment with a description above the prop in its props type.",
        },
        schema: [],
      },
      create(context) {
        const sourceCode = context.sourceCode as unknown as TsdocSourceCode;
        const checker = createPropsChecker(context, sourceCode);
        return {
          Program(node: AstNode) {
            checker.collectProgram(node);
          },
          FunctionDeclaration(node: AstNode) {
            checker.checkFunctionDeclaration(node);
          },
          VariableDeclarator(node: AstNode) {
            checker.checkDeclarator(node);
          },
        };
      },
    },
  },
};

export default componentPropsTsdocPlugin;
