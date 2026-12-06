import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * No non-JSX element creation (issue #75): the rule bans
 * building React elements with `React.createElement` /
 * `createElement`, so component code is written in JSX.
 * Folded into the `react` export — not a standalone export.
 * Carve-outs are consumer-side `allowFiles` / `allowFunctions`
 * rule options, never hard-coded paths here. Severity: 'warn'.
 * Full rationale: docs/jsx-and-create-element-rationale.md.
 */
export const noCreateElement: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {spudly: spudlyPlugin},
    rules: {'spudly/no-create-element': 'warn'},
  },
];
