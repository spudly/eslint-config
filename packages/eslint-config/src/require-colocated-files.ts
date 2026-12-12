import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * Colocated files: every source module carries a colocated
 * test, and every component module a colocated story. Folded
 * into the `base` export at 'warn' (warn since 2026-12-12;
 * issue #27 severity policy: promote to 'error' on/after
 * 2027-01-12); see `require-colocated-files-rule.ts` and
 * docs/plugin-rationale.md for the full convention.
 */
const requireColocatedFiles: Linter.Config[] = [
  {
    plugins: {spudly: spudlyPlugin},
    rules: {'spudly/require-colocated-files': 'warn'},
  },
];

export default requireColocatedFiles;
