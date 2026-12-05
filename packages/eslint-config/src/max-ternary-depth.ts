import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * Max ternary depth discipline (issue #100): ternaries may nest
 * no more than 2 levels deep — deeper nesting must be rewritten
 * as a function with early returns or a switch block. See
 * `max-ternary-depth-rule.ts` for the exact measurement.
 * Folded into the `base` export (following the max-comment-lines
 * precedent) — not a standalone export. Severity: 'warn' (issue
 * #27 policy; promotes to 'error' on/after 2027-01-04).
 */
const maxTernaryDepth: Linter.Config[] = [
  {
    plugins: {spudly: spudlyPlugin},
    rules: {'spudly/max-ternary-depth': ['warn', {max: 2}]},
  },
];

export default maxTernaryDepth;
