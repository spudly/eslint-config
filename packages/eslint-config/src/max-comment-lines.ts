import type {Linter} from 'eslint';

import maxCommentLinesPlugin from './max-comment-lines-plugin.js';

/**
 * Max comment lines: no comment block may span more than 10
 * lines, because longer explanations belong in documentation,
 * not code. Folded into the `base` export at 'warn' with
 * `{max: 10}`. See docs/plugin-rationale.md.
 */
const maxCommentLines: Linter.Config[] = [
  {
    plugins: {'max-comment-lines': maxCommentLinesPlugin},
    rules: {'max-comment-lines/max-comment-lines': ['warn', {max: 10}]},
  },
];

export default maxCommentLines;
