import unicornPlugin from 'eslint-plugin-unicorn';
import type {Linter} from 'eslint';

/**
 * Unicorn rules enabled by the v73 bump review (issue #139), O–S.
 *
 * Every rule here was decided individually by Stephen on 2026-12-11
 * (issue #139): enabled at 'warn', auto-upgrading to 'error' on
 * 2027-01-11. See each entry's inline comment.
 * Split out of `unicorn.ts` so no file exceeds the max-lines limit:
 * `unicorn` composes this block after its main block, unchanged.
 */
const unicornV73Prefer: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,js,jsx,cjs,mjs}'],
    plugins: {unicorn: unicornPlugin},
    rules: {
      'unicorn/operator-assignment': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-abort-signal-any': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-abort-signal-timeout': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-add-event-listener-options': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-aggregate-error': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-array-from-async': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-array-from-map': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-array-from-range': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-array-iterable-methods': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-array-slice': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-await': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-block-statement-over-iife': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-boolean-return': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-continue': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-direct-iteration': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-dispose': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-dom-node-html-methods': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-dom-node-replace-children': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-early-return': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-error-is-error': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-flat-math-min-max': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-global-number-constants': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-group-by': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-has-check': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-hoisting-branch-code': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-identifier-import-export-specifiers': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-iterable-in-constructor': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-iterator-helpers': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-iterator-to-array': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-location-assign': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-map-from-entries': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-math-constants': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-minimal-ternary': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-number-coercion': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-number-is-safe-integer': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-object-define-properties': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-object-destructuring-defaults': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-object-iterable-methods': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-observer-apis': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-path2d': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-private-class-fields': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-promise-try': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-promise-with-resolvers': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-regexp-escape': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-scoped-selector': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-set-methods': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-short-arrow-method': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-simple-sort-comparator': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-simplified-conditions': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-single-array-predicate': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-single-object-destructuring': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-single-replace': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-smaller-scope': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-temporal': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-then-catch': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-toggle-attribute': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-type-literal-last': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-uint8array-base64': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-unary-minus': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-unicode-code-point-escapes': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-url-can-parse': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-url-href': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-url-search-parameters': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/prefer-while-loop-condition': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/require-array-sort-compare': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/require-proxy-trap-boolean-return': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/single-line-block-comment-style': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
    },
  },

  {
    // unicorn/prefer-explicit-viewport-units is a CSS-language-only
    // rule in v73 (meta.languages: ['css/css']): putting it in the
    // JS/TS block above makes ESLint reject the whole config for JS
    // files. Stephen's #139 decision enables it at 'warn', so it lives
    // in this CSS-scoped block instead — inert for JS/TS files, and
    // active for consumers that lint CSS with @eslint/css providing
    // the css/css language.
    files: ['**/*.css'],
    plugins: {unicorn: unicornPlugin},
    rules: {
      'unicorn/prefer-explicit-viewport-units': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
    },
  },
];

export default unicornV73Prefer;
