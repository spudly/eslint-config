import type {Linter} from 'eslint';

import maxCommentLinesPlugin from './max-comment-lines-plugin.js';

/**
 * Max comment lines discipline (issue #84): no comment block may
 * span more than 10 lines — longer explanations belong in markdown
 * documentation, not in code. See `max-comment-lines-plugin.ts`
 * for the exact measurement (block-comment spans and runs of
 * consecutive standalone line comments).
 *
 * Folded into the `base` export (following the coverage-ignore
 * precedent) — not a standalone export. Severity: 'warn' (issue
 * #27 policy; promotes to 'error' on/after 2027-01-04).
 */
export const maxCommentLines: Linter.Config[] = [
  {
    plugins: {'max-comment-lines': maxCommentLinesPlugin},
    rules: {'max-comment-lines/max-comment-lines': ['warn', {max: 10}]},
  },
];

export default maxCommentLines;
