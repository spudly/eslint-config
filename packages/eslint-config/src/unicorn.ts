import unicornPlugin from 'eslint-plugin-unicorn';
import type {Linter} from 'eslint';

import unicornPending from './unicorn-pending.js';
import unicornV73 from './unicorn-v73.js';
import unicornV73Prefer from './unicorn-v73-prefer.js';
import unicornV80 from './unicorn-v80.js';

/**
 * unicorn rules for all packages.
 *
 * Ported from section 4 of Eciperay's eslint.config.ts, plus the
 * unicorn entries from section 12 (rules added by the Oct 2026 plugin
 * bump, disabled pending individual evaluation — that preserves prior
 * lint behavior exactly). Every rule is explicitly configured with its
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
      'unicorn/explicit-length-check': 'error',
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
      'unicorn/prefer-array-some': 'error',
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
      'unicorn/prefer-includes': 'error',
      'unicorn/prefer-keyboard-event-key': 'off', // no keyboard event handling in this project
      'unicorn/prefer-logical-operator-over-ternary': 'error',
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
      'unicorn/prefer-regexp-test': 'error',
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

  ...unicornV73,
  ...unicornV73Prefer,
  ...unicornV80,
  ...unicornPending,
];

export default unicorn;
