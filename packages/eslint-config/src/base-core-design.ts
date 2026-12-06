import type {Linter} from 'eslint';

/**
 * Core rules: design principles and possible-errors rules.
 *
 * Split out of `base.ts` so no file exceeds the max-lines limit:
 * `base` composes these section blocks in their original order, and
 * the composed export is unchanged. Full rationale for the core
 * rule set: docs/config-rationale.md, "Base composition".
 */
export const baseCoreDesign: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,js,jsx,cjs,mjs}'],
    rules: {
      // ── Design principles ──────────────────────────────────────────────────
      'max-lines': [
        'error',
        {max: 150, skipBlankLines: true, skipComments: true},
      ],
      // Superseded by the custom max-lines-per-function/
      // max-lines-per-function rule (issue #97), which keeps this
      // limit and counting for non-component functions and exempts
      // React components; the core rule has no such exemption.
      'max-lines-per-function': 'off',
      'no-console': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ClassDeclaration',
          message:
            'Classes are not allowed. Use plain functions and objects instead.',
        },
      ],

      // ── Possible errors / correctness ──────────────────────────────────────
      'arrow-body-style': 'off', // too opinionated; Prettier handles arrow function body formatting
      'array-callback-return': 'error',
      'no-const-assign': 'error', // recommended
      'constructor-super': 'error', // recommended
      'for-direction': 'error', // recommended
      'getter-return': 'error', // recommended
      'no-async-promise-executor': 'error', // recommended
      'no-await-in-loop': 'off', // serial async in loops is sometimes intentional
      'no-case-declarations': 'error', // recommended
      'no-class-assign': 'error', // recommended; also caught by no-restricted-syntax
      'no-compare-neg-zero': 'error', // recommended
      'no-cond-assign': 'error', // recommended
      'no-constant-binary-expression': 'error', // recommended
      'no-constant-condition': 'error', // recommended
      'no-constructor-return': 'off', // no classes in this project
      'no-control-regex': 'error', // recommended
      'no-debugger': 'error', // recommended
      'no-delete-var': 'error', // recommended
      'no-dupe-args': 'error', // recommended
      'no-dupe-else-if': 'error', // recommended
      'no-dupe-keys': 'error', // recommended
      'no-duplicate-case': 'error', // recommended
      'no-duplicate-imports': 'off', // superseded by import-x/no-duplicates
      'no-empty': 'error', // recommended
      'no-empty-character-class': 'error', // recommended
      'no-empty-pattern': 'error', // recommended
      'no-empty-static-block': 'error', // recommended
      'no-ex-assign': 'error', // recommended
      'no-extra-boolean-cast': 'error', // recommended
      'no-fallthrough': 'error', // recommended
      'no-func-assign': 'error', // recommended
      'no-global-assign': 'error', // recommended
      'no-import-assign': 'error', // recommended
      'no-inner-declarations': 'off', // not applicable in ESM (hoisting rules differ)
      'no-invalid-regexp': 'error', // recommended
      'no-irregular-whitespace': 'error', // recommended
      'no-loss-of-precision': 'off', // TS handles it (the @typescript-eslint extension was deprecated upstream and is not restored, #67)
      'no-misleading-character-class': 'error', // recommended
      'no-new-native-nonconstructor': 'error', // recommended
      'no-nonoctal-decimal-escape': 'error', // recommended
      'no-obj-calls': 'error', // recommended
      'no-octal': 'error', // recommended
      'no-promise-executor-return': 'error', // returning from a promise executor is almost always a bug
      'no-prototype-builtins': 'error', // recommended
      'no-regex-spaces': 'error', // recommended
      'no-self-assign': 'error', // recommended
      'no-self-compare': 'error', // x === x is almost always a bug; use Number.isNaN for NaN checks
      'no-setter-return': 'error', // recommended
      'no-shadow-restricted-names': 'error', // recommended
      'no-sparse-arrays': 'error', // recommended
      'no-template-curly-in-string': 'error', // catches `${var}` in regular string literals
      'no-this-before-super': 'error', // recommended
      'no-unmodified-loop-condition': 'error', // catches likely infinite loops
      'no-unreachable': 'error', // recommended
      'no-unreachable-loop': 'error', // loop body that always exits on first iteration is a bug
      'no-unsafe-finally': 'error', // recommended
      'no-unsafe-negation': 'error', // recommended
      'no-unsafe-optional-chaining': 'error', // recommended
      'no-unused-labels': 'error', // recommended
      'no-useless-backreference': 'error', // recommended
      'no-useless-catch': 'error', // recommended
      'no-useless-escape': 'error', // recommended
      'no-with': 'error', // recommended
      'require-atomic-updates': 'off', // too strict; async race conditions are managed intentionally
      'require-yield': 'error', // recommended
      'use-isnan': 'error', // recommended
      'valid-typeof': 'error', // recommended
    },
  },
];
