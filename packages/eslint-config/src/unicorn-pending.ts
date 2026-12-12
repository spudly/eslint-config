import unicornPlugin from 'eslint-plugin-unicorn';
import type {Linter} from 'eslint';

/**
 * Unicorn rules added by the Oct 2026 dependency updates.
 *
 * Disabled pending individual evaluation, which preserves prior
 * lint behavior exactly (none of them were applied before). Split
 * out of `unicorn.ts` so no file exceeds the max-lines limit:
 * `unicorn` composes this block after its main block, unchanged.
 *
 * This block also holds the nine previously enabled rules that
 * eslint-plugin-unicorn v80 wraps in `checkVueTemplate` (PR #147,
 * verified 2026-12-12): explicit-length-check,
 * no-instanceof-builtins, no-negated-array-predicate,
 * prefer-array-some, prefer-includes, prefer-minimal-ternary,
 * prefer-regexp-test, prefer-simplified-conditions, and
 * require-spread-parentheses. In v80 those are the only
 * checkVueTemplate rules this config enabled (the tenth,
 * number-literal-case, is already 'off' in `unicorn.ts`), and every
 * one of them crashes on load under ESLint 10.16 in this repo's
 * test/CI environment: the wrapper's `create` returns listeners,
 * and when the plugin is loaded through the tsx loader (which
 * gives unicorn's internal create-conversion a second module
 * instance, so its already-wrapped marker is not seen) that return
 * trips unicorn's own assertion — "Rule `create` function should
 * return `undefined`, please use `context.on()` instead of return
 * listeners" — failing every test that lints with the base config.
 * They are 'off' pending an upstream fix for the wrapper; each
 * entry records the severity to restore when that lands. Their
 * per-rule fixtures under test/rules/unicorn/ were removed with
 * them (fixtures exist only for enabled rules) and return with
 * the restore.
 */
const unicornPending: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,js,jsx,cjs,mjs}'],
    plugins: {unicorn: unicornPlugin},
    rules: {
      // eslint-plugin-unicorn 65 additions
      'unicorn/better-dom-traversing': 'off',
      'unicorn/comment-content': 'off', // polices comment prose; not in unicorn's recommended set — comment discipline here is owned by spudly/max-comment-lines (length), not content
      'unicorn/consistent-arrow-return-style': 'off', // pure return-style formatting, not in unicorn's recommended set; 2,272 existing hits of churn for no correctness gain
      'unicorn/consistent-assert': 'off',
      'unicorn/consistent-compound-words': 'off',
      'unicorn/consistent-date-clone': 'off',
      'unicorn/consistent-function-style': 'off', // overlaps spudly/component-declaration, which already governs component function style where it matters
      'unicorn/consistent-json-file-read': 'off',
      'unicorn/consistent-template-literal-escape': 'off',
      'unicorn/dom-node-dataset': 'off',
      'unicorn/explicit-length-check': 'off', // was 'error' — off pending the upstream checkVueTemplate fix described in this file's header (PR #147); restore at 'error'
      'unicorn/id-match': 'off', // identifier naming is deliberately unpoliced in this config (filename-case covers file names instead)
      'unicorn/isolated-functions': 'off',
      'unicorn/iteration-fallback-style': 'off', // niche loop-source style, not in unicorn's recommended set; not worth policing how optional loop sources are written
      'unicorn/no-accessor-recursion': 'off',
      'unicorn/no-array-fill-with-reference-type': 'off',
      'unicorn/no-array-from-fill': 'off',
      'unicorn/no-array-reverse': 'off',
      'unicorn/no-array-sort': 'off',
      'unicorn/no-asterisk-prefix-in-documentation-comments': 'off', // comment formatting, not in unicorn's recommended set; 2,976 existing hits would be a formatting migration, and comment discipline here is owned by spudly/max-comment-lines
      'unicorn/no-blob-to-file': 'off',
      'unicorn/no-canvas-to-image': 'off',
      'unicorn/no-confusing-array-splice': 'off',
      'unicorn/no-duplicate-set-values': 'off',
      'unicorn/no-exports-in-scripts': 'off',
      'unicorn/no-immediate-mutation': 'off',
      'unicorn/no-incorrect-query-selector': 'off',
      'unicorn/no-instanceof-builtins': 'off', // successor to 'unicorn/no-instanceof-array' (deprecated in unicorn 65; covers more cases) — was 'error' to preserve its enforcement; off pending the upstream checkVueTemplate fix described in this file's header (PR #147); restore at 'error'
      'unicorn/no-invalid-argument-count': 'off', // TypeScript enforces this for us (Stephen, 2026-12-11 #139 review)
      'unicorn/no-invalid-file-input-accept': 'off',
      'unicorn/no-late-current-target-access': 'off',
      'unicorn/no-manually-wrapped-comments': 'off',
      'unicorn/no-named-default': 'off',
      'unicorn/no-negated-array-predicate': 'off', // was 'warn' per Stephen's 2026-12-11 #139 review (auto-upgrade to 'error' 2027-01-11) — off pending the upstream checkVueTemplate fix described in this file's header (PR #147); restore at 'warn'
      'unicorn/no-this-outside-of-class': 'off',
      'unicorn/no-unnecessary-array-flat-depth': 'off',
      'unicorn/no-unnecessary-array-splice-count': 'off',
      'unicorn/no-unnecessary-nested-ternary': 'off',
      'unicorn/no-unnecessary-slice-end': 'error', // successor to 'unicorn/no-length-as-slice-end' (deprecated in unicorn 65; covers more cases) — kept at 'error' to preserve its enforcement
      'unicorn/no-unused-builtin-method-return': 'off', // successor to 'unicorn/no-unused-array-method-return' (deprecated in unicorn v80; covers more cases) — carried over at 'off' to preserve its predecessor's decision
      'unicorn/no-useless-collection-argument': 'off',
      'unicorn/no-useless-error-capture-stack-trace': 'off',
      'unicorn/no-useless-iterator-to-array': 'off',
      'unicorn/no-useless-recursion': 'off', // added in v73 but not covered by Stephen's 2026-12-11 #139 review — off pending individual evaluation
      'unicorn/prefer-array-last-methods': 'off',
      'unicorn/prefer-array-some': 'off', // was 'error' — off pending the upstream checkVueTemplate fix described in this file's header (PR #147); restore at 'error'
      'unicorn/prefer-bigint-literals': 'off',
      'unicorn/prefer-class-fields': 'off',
      'unicorn/prefer-classlist-toggle': 'off',
      'unicorn/prefer-else-if': 'off', // style only: forcing adjacent ifs into else-if chains gives no correctness gain, and separate ifs often read clearer
      'unicorn/prefer-get-or-insert-computed': 'off',
      'unicorn/prefer-https': 'off',
      'unicorn/prefer-import-meta-properties': 'off',
      'unicorn/prefer-includes': 'off', // was 'error' — off pending the upstream checkVueTemplate fix described in this file's header (PR #147); restore at 'error'
      'unicorn/prefer-includes-over-repeated-comparisons': 'off',
      'unicorn/prefer-iterator-concat': 'off',
      'unicorn/prefer-iterator-to-array-at-end': 'off',
      'unicorn/prefer-math-abs': 'off',
      'unicorn/prefer-minimal-ternary': 'off', // was 'warn' per Stephen's 2026-12-11 #139 review (auto-upgrade to 'error' 2027-01-11) — off pending the upstream checkVueTemplate fix described in this file's header (PR #147); restore at 'warn'
      'unicorn/prefer-queue-microtask': 'off',
      'unicorn/prefer-regexp-test': 'off', // was 'error' — off pending the upstream checkVueTemplate fix described in this file's header (PR #147); restore at 'error'
      'unicorn/prefer-response-static-json': 'off',
      'unicorn/prefer-simple-condition-first': 'off',
      'unicorn/prefer-simplified-conditions': 'off', // was 'warn' per Stephen's 2026-12-11 #139 review (auto-upgrade to 'error' 2027-01-11) — off pending the upstream checkVueTemplate fix described in this file's header (PR #147); restore at 'warn'
      'unicorn/prefer-single-call': 'error', // successor to 'unicorn/no-array-push-push' (deprecated in unicorn 65; covers more cases) — kept at 'error' to preserve its enforcement
      'unicorn/prefer-split-limit': 'off',
      'unicorn/prefer-string-match-all': 'off',
      'unicorn/prefer-string-pad-start-end': 'off',
      'unicorn/prefer-string-repeat': 'off',
      'unicorn/require-css-escape': 'off',
      'unicorn/require-frontmatter-fields': 'off', // YAML frontmatter requirements are outside this config's JS/TS scope; nothing here lints content markdown
      'unicorn/require-module-attributes': 'off',
      'unicorn/require-module-specifiers': 'off',
      'unicorn/require-passive-events': 'off',
      'unicorn/require-spread-parentheses': 'off', // was 'warn' per Stephen's 2026-12-12 reconciliation directive (auto-upgrade to 'error' 2027-01-12) — off pending the upstream checkVueTemplate fix described in this file's header (PR #147); restore at 'warn'
      'unicorn/switch-case-break-position': 'off',
      'unicorn/try-complexity': 'off',
    },
  },
];

export default unicornPending;
