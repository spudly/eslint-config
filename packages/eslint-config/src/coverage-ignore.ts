import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * Coverage-ignore discipline: every `istanbul ignore` /
 * `c8 ignore` comment must include a `-- reason`. Ported from
 * Eciperay's local rule; folded into `base` and also a
 * standalone export (issue #92) at 'error'. Full rationale:
 * `docs/config-rationale.md` (import-x and coverage-ignore).
 */
const coverageIgnore: Linter.Config[] = [
  {
    plugins: {spudly: spudlyPlugin},
    rules: {'spudly/require-description': 'error'},
  },
];

export default coverageIgnore;
