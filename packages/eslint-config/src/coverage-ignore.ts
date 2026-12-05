import type {Linter} from 'eslint';

import coverageIgnorePlugin from './coverage-ignore-plugin.js';

/**
 * Coverage-ignore discipline — section 10 of Eciperay's
 * eslint.config.ts: every `istanbul ignore` / `c8 ignore` comment must
 * include a `-- reason`, so a coverage suppression is always
 * self-documenting (same spirit as the eslint-comments discipline in
 * `base`).
 *
 * Ported from Eciperay's local custom rule at Stephen's direction
 * (2026-10-24). Applies globally with no `files` glob, exactly as in
 * Eciperay. Folded into the `base` export (Stephen, 2026-10-24), and
 * also a standalone export (issue #92): Eciperay consumes this rule
 * today as its own standalone section 10 block rather than through
 * `base`, so the standalone export is what lets it delete its local
 * `eslint-rules/coverage-ignore-require-description.*` files and
 * consume the rule from this package directly.
 *
 * Severity: 'error', as it has shipped in `base` since the original
 * port and as Eciperay's section 10 sets it — this is not a newly
 * enabled rule, so the issue #27 start-at-'warn' policy does not
 * apply to it.
 */
const coverageIgnore: Linter.Config[] = [
  {
    plugins: {'coverage-ignore': coverageIgnorePlugin},
    rules: {'coverage-ignore/require-description': 'error'},
  },
];

export default coverageIgnore;
