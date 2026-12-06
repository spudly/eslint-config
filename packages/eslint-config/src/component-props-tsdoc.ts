import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * Component props TSDoc descriptions (issue #95): the
 * `spudly/component-props-tsdoc` rule — see
 * `component-props-tsdoc-rule.ts` and
 * `docs/plugin-rationale.md`. Folded into the `react` export,
 * not a standalone export. Severity: 'warn' (issue #27 policy;
 * promote on/after 2027-01-05).
 */
export const componentPropsTsdoc: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {spudly: spudlyPlugin},
    rules: {'spudly/component-props-tsdoc': 'warn'},
  },
];
