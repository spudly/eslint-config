import unicornPlugin from 'eslint-plugin-unicorn';
import type {Linter} from 'eslint';

/**
 * Unicorn rules added by eslint-plugin-unicorn v80 (the v73 -> v80
 * Dependabot bump, PR #147), reconciled per Stephen's 2026-12-12
 * rule-reconciliation directive: every new rule gets an explicit
 * entry, new JS rules start at 'warn' (auto-upgrade to 'error' on
 * 2027-01-12, a month out, per the new-rule severity process), and
 * deprecated rules are carried to their replacements at the old
 * severity (see unicorn-pending.ts for
 * no-unused-array-method-return -> no-unused-builtin-method-return)
 * or removed when they moved out of the plugin
 * (prefer-explicit-viewport-units moved to eslint-cssicorn, which
 * this package does not compose — its CSS-scoped block is gone from
 * unicorn-v73-prefer.ts).
 * Split out of `unicorn.ts` so no file exceeds the max-lines limit:
 * `unicorn` composes this block after the v73 blocks, unchanged.
 */
const unicornV80: Linter.Config[] = [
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
      'unicorn/no-leading-empty-lines': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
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
      'unicorn/prefer-options-parameter': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-promise-static-methods': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-regexp-exec': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-short-escape-sequences': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-temporal-conversion': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/prefer-uint8array-hex': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
      'unicorn/require-spread-parentheses': 'warn', // warn-first per Stephen's 2026-12-12 reconciliation directive; auto-upgrade to 'error' 2027-01-12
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
];

export default unicornV80;
