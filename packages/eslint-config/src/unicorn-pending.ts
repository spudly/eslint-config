import unicornPlugin from 'eslint-plugin-unicorn';
import type {Linter} from 'eslint';

/**
 * Unicorn rules added by the Oct 2026 dependency updates.
 *
 * Disabled pending individual evaluation, which preserves prior
 * lint behavior exactly (none of them were applied before). Split
 * out of `unicorn.ts` so no file exceeds the max-lines limit:
 * `unicorn` composes this block after its main block, unchanged.
 */
const unicornPending: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,js,jsx,cjs,mjs}'],
    plugins: {unicorn: unicornPlugin},
    rules: {
      // eslint-plugin-unicorn 65 additions
      'unicorn/better-dom-traversing': 'off',
      'unicorn/comment-content': 'off', // left off per Stephen's 2026-12-11 #139 review
      'unicorn/consistent-arrow-return-style': 'off', // left off per Stephen's 2026-12-11 #139 review
      'unicorn/consistent-assert': 'off',
      'unicorn/consistent-compound-words': 'off',
      'unicorn/consistent-date-clone': 'off',
      'unicorn/consistent-function-style': 'off', // left off per Stephen's 2026-12-11 #139 review
      'unicorn/consistent-json-file-read': 'off',
      'unicorn/consistent-template-literal-escape': 'off',
      'unicorn/dom-node-dataset': 'off',
      'unicorn/id-match': 'off', // left off per Stephen's 2026-12-11 #139 review
      'unicorn/isolated-functions': 'off',
      'unicorn/iteration-fallback-style': 'off', // left off per Stephen's 2026-12-11 #139 review
      'unicorn/no-accessor-recursion': 'off',
      'unicorn/no-array-fill-with-reference-type': 'off',
      'unicorn/no-array-from-fill': 'off',
      'unicorn/no-array-reverse': 'off',
      'unicorn/no-array-sort': 'off',
      'unicorn/no-asterisk-prefix-in-documentation-comments': 'off', // left off per Stephen's 2026-12-11 #139 review
      'unicorn/no-blob-to-file': 'off',
      'unicorn/no-canvas-to-image': 'off',
      'unicorn/no-confusing-array-splice': 'off',
      'unicorn/no-duplicate-set-values': 'off',
      'unicorn/no-exports-in-scripts': 'off',
      'unicorn/no-immediate-mutation': 'off',
      'unicorn/no-incorrect-query-selector': 'off',
      'unicorn/no-instanceof-builtins': 'error', // successor to 'unicorn/no-instanceof-array' (deprecated in unicorn 65; covers more cases) — kept at 'error' to preserve its enforcement
      'unicorn/no-invalid-argument-count': 'off', // TypeScript enforces this for us (Stephen, 2026-12-11 #139 review)
      'unicorn/no-invalid-file-input-accept': 'off',
      'unicorn/no-late-current-target-access': 'off',
      'unicorn/no-manually-wrapped-comments': 'off',
      'unicorn/no-named-default': 'off',
      'unicorn/no-this-outside-of-class': 'off',
      'unicorn/no-unnecessary-array-flat-depth': 'off',
      'unicorn/no-unnecessary-array-splice-count': 'off',
      'unicorn/no-unnecessary-nested-ternary': 'off',
      'unicorn/no-unnecessary-slice-end': 'error', // successor to 'unicorn/no-length-as-slice-end' (deprecated in unicorn 65; covers more cases) — kept at 'error' to preserve its enforcement
      'unicorn/no-unused-array-method-return': 'off',
      'unicorn/no-useless-collection-argument': 'off',
      'unicorn/no-useless-error-capture-stack-trace': 'off',
      'unicorn/no-useless-iterator-to-array': 'off',
      'unicorn/no-useless-recursion': 'off', // added in v73 but not covered by Stephen's 2026-12-11 #139 review — off pending individual evaluation
      'unicorn/prefer-array-last-methods': 'off',
      'unicorn/prefer-bigint-literals': 'off',
      'unicorn/prefer-class-fields': 'off',
      'unicorn/prefer-classlist-toggle': 'off',
      'unicorn/prefer-else-if': 'off', // left off per Stephen's 2026-12-11 #139 review
      'unicorn/prefer-get-or-insert-computed': 'off',
      'unicorn/prefer-https': 'off',
      'unicorn/prefer-import-meta-properties': 'off',
      'unicorn/prefer-includes-over-repeated-comparisons': 'off',
      'unicorn/prefer-iterator-concat': 'off',
      'unicorn/prefer-iterator-to-array-at-end': 'off',
      'unicorn/prefer-math-abs': 'off',
      'unicorn/prefer-queue-microtask': 'off',
      'unicorn/prefer-response-static-json': 'off',
      'unicorn/prefer-simple-condition-first': 'off',
      'unicorn/prefer-single-call': 'error', // successor to 'unicorn/no-array-push-push' (deprecated in unicorn 65; covers more cases) — kept at 'error' to preserve its enforcement
      'unicorn/prefer-split-limit': 'off',
      'unicorn/prefer-string-match-all': 'off',
      'unicorn/prefer-string-pad-start-end': 'off',
      'unicorn/prefer-string-repeat': 'off',
      'unicorn/require-css-escape': 'off',
      'unicorn/require-frontmatter-fields': 'off', // left off per Stephen's 2026-12-11 #139 review
      'unicorn/require-module-attributes': 'off',
      'unicorn/require-module-specifiers': 'off',
      'unicorn/require-passive-events': 'off',
      'unicorn/switch-case-break-position': 'off',
      'unicorn/try-complexity': 'off',
    },
  },
];

export default unicornPending;
