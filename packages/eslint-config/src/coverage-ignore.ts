import type {Linter} from 'eslint';

import coverageIgnorePlugin from './coverage-ignore-plugin.js';

/**
 * Coverage-ignore discipline: every `istanbul ignore` / `c8 ignore`
 * comment must include a `-- reason`, so a coverage suppression is
 * always self-documenting (same spirit as the eslint-comments
 * discipline in `base`).
 *
 * Applies globally with no `files` glob. Folded into the `base`
 * export — not a standalone export.
 */
export const coverageIgnore: Linter.Config[] = [
  {
    plugins: {'coverage-ignore': coverageIgnorePlugin},
    rules: {'coverage-ignore/require-description': 'error'},
  },
];

export default coverageIgnore;
