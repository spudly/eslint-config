import unicornPlugin from 'eslint-plugin-unicorn';
import type {Linter} from 'eslint';

/**
 * Unicorn rules enabled by the v73 bump review (issue #139), A–N.
 *
 * Every rule here was decided individually by Stephen on 2026-12-11
 * (issue #139): enabled at 'warn', auto-upgrading to 'error' on
 * 2027-01-11. See each entry's inline comment.
 * Split out of `unicorn.ts` so no file exceeds the max-lines limit:
 * `unicorn` composes this block after its main block, unchanged.
 */
const unicornV73: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,js,jsx,cjs,mjs}'],
    plugins: {unicorn: unicornPlugin},
    rules: {
      'unicorn/class-reference-in-static-methods': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/consistent-boolean-name': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/consistent-class-member-order': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/consistent-conditional-object-spread': ['warn', 'ternary'], // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/consistent-export-decorator-position': ['warn', 'above'], // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/consistent-optional-chaining': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/consistent-tuple-labels': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/default-export-style': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/explicit-timer-delay': ['warn', 'always'], // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/logical-assignment-operators': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/max-nested-calls': ['warn', {max: 3}], // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-accidental-bitwise-operator': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-array-concat-in-loop': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-array-front-mutation': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-array-sort-for-min-max': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-array-splice': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-async-promise-finally': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-boolean-sort-comparator': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-break-in-nested-loop': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-chained-comparison': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-collection-bracket-access': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-computed-property-existence-check': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-confusing-array-with': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-constant-zero-expression': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-declarations-before-early-exit': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-double-comparison': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-duplicate-if-branches': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-duplicate-logical-operands': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-duplicate-loops': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-error-property-assignment': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-global-object-property-assignment': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-impossible-length-comparison': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-incorrect-template-string-interpolation': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-invalid-character-comparison': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-invalid-well-known-symbol-methods': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-late-event-control': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-loop-iterable-mutation': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-mismatched-map-key': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-misrefactored-assignment': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-missing-local-resource': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-multiple-promise-resolver-calls': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-negated-comparison': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-non-function-verb-prefix': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-nonstandard-builtin-properties': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-object-methods-with-collections': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-optional-chaining-on-undeclared-variable': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-redundant-comparison': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-return-array-push': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-selector-as-dom-name': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-shorthand-property-overrides': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-subtraction-comparison': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-top-level-assignment-in-function': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-top-level-side-effects': ['warn', {checkUnknownCalls: true}], // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11 — v80 changed the default to checkUnknownCalls: false, which stops reporting bare unknown top-level calls (the behavior the #139 review enabled); the explicit option preserves it (PR #147)
      'unicorn/no-transition-all': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-uncalled-method': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-undeclared-class-members': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unnecessary-array-flat-map': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unnecessary-boolean-comparison': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unnecessary-fetch-options': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unnecessary-global-this': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unnecessary-splice': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unnecessary-string-trim': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unreadable-for-of-expression': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unreadable-new-expression': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unreadable-object-destructuring': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unsafe-buffer-conversion': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unsafe-dom-html': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unsafe-promise-all-settled-values': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unsafe-property-key': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unsafe-sqlite-interpolation': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-unsafe-string-replacement': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-useless-boolean-cast': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-useless-coercion': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-useless-compound-assignment': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-useless-concat': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-useless-continue': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-useless-delete-check': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-useless-else': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-useless-logical-operand': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-useless-override': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-useless-re-export': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-useless-template-literals': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
      'unicorn/no-xor-as-exponentiation': 'warn', // warn-first per Stephen's 2026-12-11 #139 review; auto-upgrade to 'error' 2027-01-11
    },
  },

  {
    // Stephen's #139 decision for unicorn/max-nested-calls: enabled for
    // source files, 'off' for test files — follows the test-file block
    // pattern in base.ts (issue #29), with the *.test.* / *.spec.*
    // globs the decision names.
    files: ['**/*.test.{ts,js,tsx,jsx,cjs}', '**/*.spec.{ts,js}'],
    plugins: {unicorn: unicornPlugin},
    rules: {'unicorn/max-nested-calls': 'off'},
  },
];

export default unicornV73;
