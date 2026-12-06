import type {ESLint} from 'eslint';

import {createPropsChecker} from './component-props-tsdoc-visitors.js';
import type {TsdocSourceCode} from './component-props-tsdoc-helpers.js';
import type {AstNode} from './react-component-detection.js';

/**
 * The `component-props-tsdoc` rule (issue #95): every property
 * of an exported React component's props type must carry a
 * TSDoc block comment with a non-empty description. Detection
 * is syntactic and shared with `component-declaration` (see
 * `src/react-component-detection.ts`); the full semantics and
 * scope decisions live in `docs/plugin-rationale.md`.
 * Wiring: folded into the shared `react` export at 'warn'.
 */

const componentPropsTsdocRule: NonNullable<ESLint.Plugin['rules']>[string] = {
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
};

export default componentPropsTsdocRule;
