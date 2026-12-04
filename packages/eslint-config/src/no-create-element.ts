import type {Linter} from 'eslint';

import noCreateElementPlugin from './no-create-element-plugin.js';

/**
 * No non-JSX element creation (issue #75; Stephen's directive,
 * 2026-12-04, reviewing design-system PR #1006): the ported
 * `no-create-element/no-create-element` rule bans building React
 * elements with `React.createElement` / `createElement` calls, so
 * component code is written in JSX. See
 * `no-create-element-plugin.ts` for the exact detection semantics
 * and its false-positive guards (only callees provably bound to
 * React's `createElement` are flagged).
 *
 * Folded into the `react` export (following the jsx-no-literals
 * precedent) — not a standalone export, per the small export
 * surface Stephen directed on 2026-10-24.
 *
 * Carve-outs are stated in the rule's OPTIONS, never as
 * hard-coded paths in this package (issue #75): a consumer whose
 * test utilities or render helpers legitimately cannot be JSX
 * overrides the rule entry in its own config with `allowFiles`
 * glob patterns and/or `allowFunctions` names, e.g.
 *
 * ```ts
 * rules: {
 *   'no-create-element/no-create-element': [
 *     'warn',
 *     {allowFiles: ['src/test-utils.tsx'], allowFunctions: ['renderWithProviders']},
 *   ],
 * }
 * ```
 *
 * Severity: 'warn' (issue #27 severity policy: a newly enabled
 * rule starts at 'warn' and promotes to 'error' after one month —
 * promote on/after 2027-01-04 by the monthly promotion task).
 */
export const noCreateElement: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {'no-create-element': noCreateElementPlugin},
    rules: {'no-create-element/no-create-element': 'warn'},
  },
];

export default noCreateElement;
