import unicornPlugin from 'eslint-plugin-unicorn';
import type {Linter} from 'eslint';

/**
 * unicorn rules for all packages — every unicorn block lives in
 * this one file, in composition order: the main block; the v73
 * review additions (issue #139), A–N then O–S; the v80 additions
 * (PR #147); the v81 additions (PR #162); and the pending block (rules disabled pending
 * evaluation or an upstream fix). Ported from section 4 of
 * Eciperay's eslint.config.ts, plus the unicorn entries from
 * section 12. Every rule is explicitly configured with its
 * rationale inline.
 */
const unicorn: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,js,jsx,cjs,mjs}'],
    plugins: {unicorn: unicornPlugin},
    rules: {
      'unicorn/catch-error-name': 'error',
      'unicorn/consistent-destructuring': 'off', // too opinionated; mixed destructuring is often clearer
      'unicorn/consistent-empty-array-spread': 'error',
      'unicorn/consistent-existence-index-check': 'error',
      'unicorn/consistent-function-scoping': 'error',
      'unicorn/custom-error-definition': 'off', // we use plain Error objects, not custom subclasses
      'unicorn/empty-brace-spaces': 'off', // formatting owned by Prettier — eslint-config-prettier disables this in base; explicit off so the source matches the effective config
      'unicorn/error-message': 'error',
      'unicorn/escape-case': 'error',
      'unicorn/expiring-todo-comments': 'error',
      'unicorn/filename-case': [
        'error',
        {
          cases: {camelCase: true, pascalCase: true},
          ignore: [
            /^react-native\.config\.(?:js|cjs)$/u,
            // Jest-mandated directory names, the colocated snapshot
            // directory (issue #37), and the mcp-server package directory
            // (unicorn >=66 also checks directory names against the cases).
            /^(?:__tests__|__mocks__|__snapshots__|mcp-server)$/u,
            // Colocated test companions (issue #37): the sanctioned
            // dotted infixes are part of the file's name, not a case
            // violation — the base name's case is policed exactly by
            // spudly/exact-base-name.
            /^.+\.(?:test|test\.e2e|stories)\.[^.]+$/u,
          ],
        },
      ],
      'unicorn/import-style': 'off', // too opinionated about named vs default vs namespace imports
      'unicorn/name-replacements': 'off', // renamed from 'unicorn/prevent-abbreviations' in eslint-plugin-unicorn v73 (issue #139) — carried over at 'off': too aggressive; blocks common patterns like req, res, params, fn, i
      'unicorn/new-for-builtins': 'error',
      'unicorn/no-abusive-eslint-disable': 'error',
      'unicorn/no-anonymous-default-export': 'off', // React components often use anonymous arrow functions
      'unicorn/no-array-callback-reference': 'off', // too strict; point-free style is valid functional programming
      'unicorn/no-array-method-this-argument': 'error',
      'unicorn/no-array-reduce': 'off', // reduce is valid functional programming; we allow it
      'unicorn/no-await-expression-member': 'error',
      'unicorn/no-await-in-promise-methods': 'error',
      'unicorn/no-barrel-files': 'warn', // warn-first per Stephen's 2026-12-11 directive; promotion to 'error' is a later decision (max-comment-lines pattern)
      'unicorn/no-console-spaces': 'error',
      'unicorn/no-document-cookie': 'off', // no browser/DOM code in this project
      'unicorn/no-empty-file': 'error',
      'unicorn/no-for-each': 'error', // renamed from 'unicorn/no-array-for-each' in eslint-plugin-unicorn v73 (issue #139) — carried over at 'error'
      'unicorn/no-for-loop': 'error',
      'unicorn/no-invalid-fetch-options': 'off', // no browser fetch API usage in this project
      'unicorn/no-invalid-remove-event-listener': 'off', // no DOM event listener code in this project
      'unicorn/no-keyword-prefix': 'off', // too opinionated; `newItem` and `classNames` are valid names
      'unicorn/no-lonely-if': 'error',
      'unicorn/no-magic-array-flat-depth': 'error',
      'unicorn/no-negated-condition': 'error',
      'unicorn/no-negation-in-equality-check': 'error',
      'unicorn/no-nested-ternary': 'off', // formatting owned by Prettier — eslint-config-prettier disables this in base; explicit off so the source matches the effective config
      'unicorn/no-new-array': 'error',
      'unicorn/no-new-buffer': 'off', // no direct Buffer usage; n/no-deprecated-api covers Node.js Buffer misuse
      'unicorn/no-null': 'off', // null is a valid value in database records and API responses
      'unicorn/no-object-as-default-parameter': 'error',
      'unicorn/no-process-exit': 'off', // handled by n/no-process-exit in the server section
      'unicorn/no-single-promise-in-promise-methods': 'error',
      'unicorn/no-static-only-class': 'error',
      'unicorn/no-thenable': 'error',
      'unicorn/no-this-assignment': 'error',
      'unicorn/no-typeof-undefined': 'error',
      'unicorn/no-unnecessary-await': 'error',
      'unicorn/no-unnecessary-polyfills': 'off', // not using polyfills
      'unicorn/no-unreadable-array-destructuring': 'error',
      'unicorn/no-unreadable-iife': 'error',
      'unicorn/no-unused-properties': 'off', // too noisy with TypeScript types and interface declarations
      'unicorn/no-useless-fallback-in-spread': 'error',
      'unicorn/no-useless-length-check': 'error',
      'unicorn/no-useless-promise-resolve-reject': 'error',
      'unicorn/no-useless-spread': 'error',
      'unicorn/no-useless-switch-case': 'error',
      'unicorn/no-useless-undefined': 'error',
      'unicorn/no-zero-fractions': 'error',
      'unicorn/number-literal-case': 'off', // formatting owned by Prettier — eslint-config-prettier disables this in base; explicit off so the source matches the effective config
      'unicorn/numeric-separators-style': 'error',
      'unicorn/prefer-add-event-listener': 'off', // no DOM code in this project
      'unicorn/prefer-array-find': 'error',
      'unicorn/prefer-array-flat': 'error',
      'unicorn/prefer-array-flat-map': 'error',
      'unicorn/prefer-array-index-of': 'error',
      'unicorn/prefer-at': 'error',
      'unicorn/prefer-blob-reading-methods': 'off', // no browser Blob API in this project
      'unicorn/prefer-code-point': 'error',
      'unicorn/prefer-date-now': 'error',
      'unicorn/prefer-default-parameters': 'error',
      'unicorn/prefer-dom-node-append': 'off', // no DOM manipulation in this project
      'unicorn/prefer-dom-node-remove': 'off', // no DOM manipulation in this project
      'unicorn/prefer-dom-node-text-content': 'off', // no DOM text content in this project
      'unicorn/prefer-event-target': 'off', // no DOM event handling in this project
      'unicorn/prefer-export-from': 'error',
      'unicorn/prefer-global-this': 'off', // no cross-environment global access needed
      'unicorn/prefer-keyboard-event-key': 'off', // no keyboard event handling in this project
      'unicorn/prefer-logical-operator-over-ternary': 'off', // disabled by Stephen 2026-12-12 (v80 review): ternary form stays acceptable; flagged sites are not rewritten
      'unicorn/prefer-math-min-max': 'error',
      'unicorn/prefer-math-trunc': 'error',
      'unicorn/prefer-modern-dom-apis': 'off', // no DOM code in this project
      'unicorn/prefer-modern-math-apis': 'error',
      'unicorn/prefer-module': 'error',
      'unicorn/prefer-native-coercion-functions': 'error',
      'unicorn/prefer-negative-index': 'error',
      'unicorn/prefer-node-protocol': 'error',
      'unicorn/prefer-number-properties': 'error',
      'unicorn/prefer-object-from-entries': 'error',
      'unicorn/prefer-optional-catch-binding': 'error',
      'unicorn/prefer-prototype-methods': 'error',
      'unicorn/prefer-query-selector': 'off', // no DOM code in this project
      'unicorn/prefer-reflect-apply': 'off', // too opinionated; fn.apply is readable and common
      'unicorn/prefer-set-has': 'error',
      'unicorn/prefer-set-size': 'error',
      'unicorn/prefer-spread': 'error',
      'unicorn/prefer-string-raw': 'error',
      'unicorn/prefer-string-replace-all': 'error',
      'unicorn/prefer-string-slice': 'error',
      'unicorn/prefer-string-starts-ends-with': 'error',
      'unicorn/prefer-string-trim-start-end': 'error',
      'unicorn/prefer-structured-clone': 'off', // no complex object cloning needed in this project
      'unicorn/prefer-switch': 'error',
      'unicorn/prefer-ternary': 'error',
      'unicorn/prefer-top-level-await': 'off', // not compatible with Jest test environment and some RN bootstrap patterns
      'unicorn/prefer-type-error': 'error',
      'unicorn/relative-url-style': 'error',
      'unicorn/require-array-join-separator': 'error',
      'unicorn/require-number-to-fixed-digits-argument': 'error',
      'unicorn/require-post-message-target-origin': 'off', // no postMessage usage in this project
      'unicorn/string-content': 'off', // too opinionated; string content choices are intentional
      'unicorn/switch-case-braces': 'error',
      'unicorn/template-indent': 'off', // formatting owned by Prettier — eslint-config-prettier disables this in base; explicit off so the source matches the effective config
      'unicorn/text-encoding-identifier-case': 'error',
      'unicorn/throw-new-error': 'error',
    },
  },

  /**
   * Unicorn rules enabled by the v73 bump review (issue #139), A–N.
   *
   * Every rule here was decided individually by Stephen on 2026-12-11
   * (issue #139): enabled at 'warn', auto-upgrading to 'error' on
   * 2027-01-11. See each entry's inline comment.
   */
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

  /**
   * Unicorn rules enabled by the v73 bump review (issue #139), O–S.
   *
   * Every rule here was decided individually by Stephen on 2026-12-11
   * (issue #139): enabled at 'warn', auto-upgrading to 'error' on
   * 2027-01-11. See each entry's inline comment.
   */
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
  // unicorn/prefer-explicit-viewport-units lived in a CSS-scoped
  // block here in v73, but v80 deprecated it: it moved out of
  // eslint-plugin-unicorn to eslint-cssicorn as
  // cssicorn/prefer-explicit-viewport-units, and this package does
  // not compose that plugin — so the entry is removed, per the
  // check-rules deprecated policy (Stephen's 2026-12-12
  // rule-reconciliation directive for the v80 bump, PR #147).

  /**
   * Unicorn rules added by eslint-plugin-unicorn v80 (the v73 -> v80
   * Dependabot bump, PR #147), reconciled per Stephen's 2026-12-12
   * rule-reconciliation directive: every new rule gets an explicit
   * entry, new JS rules start at 'warn' (auto-upgrade to 'error' on
   * 2027-01-12, a month out, per the new-rule severity process), and
   * deprecated rules are carried to their replacements at the old
   * severity (see the pending section below for
   * no-unused-array-method-return -> no-unused-builtin-method-return)
   * or removed when they moved out of the plugin
   * (prefer-explicit-viewport-units moved to eslint-cssicorn, which
   * this package does not compose — its CSS-scoped block is gone from
   * the v73 prefer section above).
   */
  {
    files: ['**/*.{ts,tsx,js,jsx,cjs,mjs}'],
    plugins: {unicorn: unicornPlugin},
    rules: {
      'unicorn/no-async-iterator-callback': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-conflicting-constraints': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-incomplete-accessor-override': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-ineffective-csp-directives': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-invalid-boolean-attribute-value': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-invalid-dom-token': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-invalid-integrity': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-invalid-intl-options': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-invalid-property-descriptor': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-invalid-response-options': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-invalid-style-set-property': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-invalid-temporal-arithmetic': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-invalid-url-protocol-comparison': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-leading-empty-lines': 'off', // left off by Stephen's 2026-12-12 v80 rule review: redundant with Prettier
      'unicorn/no-prevent-default-in-passive-listener': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-repeated-call-wrappers': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-unnecessary-default-arguments': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-unnecessary-parameters': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-unsafe-json-serialization': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-unused-iterator-helper': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-url-in-search-params': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-useless-set-construction': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/no-using-resource-escape': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-combined-guards': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-escaped-irregular-whitespace': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-iterator-zip': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-json-import': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-literal-ascii': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-options-parameter': 'off', // left off by Stephen's 2026-12-12 v80 rule review
      'unicorn/prefer-promise-static-methods': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-regexp-exec': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-short-escape-sequences': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-temporal-conversion': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-uint8array-hex': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/require-text-decoder-streaming': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      // New in v80 but language-only rules (meta.languages names no
      // js/js language): enabling any of them — even in a block
      // scoped to their file extensions — makes ESLint reject the
      // config for every consumer that lints those files without
      // the matching language plugin (verified against v80: the
      // error's own fix is to set the severity to 'off'). This
      // package ships no JSON/CSS/Markdown language plugin, so they
      // are explicitly off until a language-scoped export exists.
      'unicorn/comma-spacing': 'off', // JSON/SOML-only in v80; no JSON language plugin is shipped — see the note above
      'unicorn/indent': 'off', // CSS/JSON-only in v80; no CSS or JSON language plugin is shipped — see the note above
      'unicorn/key-name-casing': 'off', // JSON/SOML/YAML/TOML-only in v80; no data-file language plugin is shipped — see the note above
      'unicorn/no-empty-link-text': 'off', // Markdown-only in v80; no Markdown language plugin is shipped — see the note above
      'unicorn/no-javascript-url': 'off', // Markdown-only in v80; no Markdown language plugin is shipped — see the note above
      'unicorn/no-loss-of-precision': 'off', // CSS/JSON/TOML/SOML-only in v80 (no js/js); no data-file language plugin is shipped — see the note above
    },
  },

  /**
   * Unicorn rules added by eslint-plugin-unicorn v81 (the v80 -> v81
   * Dependabot bump, PR #162), reconciled per Stephen's 2026-12-12
   * rule-reconciliation directive: every new rule gets an explicit
   * entry, and new JS rules start at 'warn' (auto-upgrade to 'error'
   * on 2027-01-21, a month out, per the new-rule severity process).
   * The v81 audit found no removed, renamed, or newly deprecated
   * rules still configured in this package.
   */
  {
    files: ['**/*.{ts,tsx,js,jsx,cjs,mjs}'],
    plugins: {unicorn: unicornPlugin},
    rules: {
      'unicorn/no-adjacent-block-comments': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-21
      'unicorn/no-caught-error-message-rewrite': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-21
      'unicorn/no-magic-escape-sequences': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-21
      'unicorn/no-two-element-array-literal-loop': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-21
      'unicorn/prefer-map-get': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-21
      'unicorn/prefer-named-character-references': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-21
      'unicorn/prefer-string-coercion': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-21
    },
  },

  /**
   * Unicorn rules added by the Oct 2026 dependency updates.
   *
   * Disabled pending individual evaluation, which preserves prior
   * lint behavior exactly (none of them were applied before).
   *
   * This block also holds the nine previously enabled rules that
   * eslint-plugin-unicorn v80 wraps in `checkVueTemplate` (PR #147,
   * verified 2026-12-12): explicit-length-check,
   * no-instanceof-builtins, no-negated-array-predicate,
   * prefer-array-some, prefer-includes, prefer-minimal-ternary,
   * prefer-regexp-test, prefer-simplified-conditions, and
   * require-spread-parentheses. In v80 those are the only
   * checkVueTemplate rules this config enabled (the tenth,
   * number-literal-case, is already 'off' in the main block above),
   * and every one of them crashes on load under ESLint 10.16 in this
   * repo's test/CI environment: the wrapper's `create` returns
   * listeners, and when the plugin is loaded through the tsx loader
   * (which gives unicorn's internal create-conversion a second module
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

export default unicorn;
