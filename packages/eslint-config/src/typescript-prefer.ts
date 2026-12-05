import type {Linter} from 'eslint';
import tseslint from 'typescript-eslint';

/**
 * TypeScript rules (prefer-* family and the tail of the rule list).
 *
 * Split out of `typescript.ts` so no file exceeds the max-lines
 * limit: `typescript` composes this block after its main block, with
 * the same files, parser, and plugin, so the export is unchanged.
 */
export const typescriptPrefer: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    plugins: {'@typescript-eslint': tseslint.plugin},
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {projectService: true},
    },
    rules: {
      '@typescript-eslint/prefer-as-const': 'error',
      '@typescript-eslint/prefer-destructuring': 'off', // too opinionated; destructuring is not always clearer
      '@typescript-eslint/prefer-enum-initializers': 'off', // we avoid enums in favour of plain objects/unions
      '@typescript-eslint/prefer-find': 'warn',
      '@typescript-eslint/prefer-for-of': 'warn',
      '@typescript-eslint/prefer-function-type': 'warn',
      '@typescript-eslint/prefer-includes': 'warn',
      '@typescript-eslint/prefer-literal-enum-member': 'error',
      '@typescript-eslint/prefer-namespace-keyword': 'error',
      '@typescript-eslint/prefer-nullish-coalescing': 'warn',
      '@typescript-eslint/prefer-optional-chain': 'warn',
      '@typescript-eslint/prefer-promise-reject-errors': 'error',
      '@typescript-eslint/prefer-readonly': 'off', // too strict; mutability is fine in local scope
      '@typescript-eslint/prefer-readonly-parameter-types': 'off', // too strict and very noisy
      '@typescript-eslint/prefer-reduce-type-parameter': 'error',
      '@typescript-eslint/prefer-regexp-exec': 'warn',
      '@typescript-eslint/prefer-return-this-type': 'error',
      '@typescript-eslint/prefer-string-starts-ends-with': 'warn',
      '@typescript-eslint/promise-function-async': 'off', // too strict; sync wrappers of async functions are valid
      '@typescript-eslint/related-getter-setter-pairs': 'error',
      '@typescript-eslint/require-array-sort-compare': 'off', // too strict; default numeric sort is often intentional
      '@typescript-eslint/require-await': 'error',
      '@typescript-eslint/restrict-plus-operands': 'error',
      '@typescript-eslint/restrict-template-expressions': 'error',
      '@typescript-eslint/return-await': 'off', // conflicts with our try/catch patterns where returning a promise is valid
      '@typescript-eslint/strict-boolean-expressions': 'off', // too strict; idiomatic JS truthiness is intentional
      '@typescript-eslint/strict-void-return': 'off', // too strict; void callbacks are common in React event handlers
      '@typescript-eslint/switch-exhaustiveness-check': 'off', // TypeScript's never-type handles this at compile time
      '@typescript-eslint/triple-slash-reference': 'error',
      '@typescript-eslint/unbound-method': 'error',
      '@typescript-eslint/unified-signatures': 'error',
      '@typescript-eslint/use-unknown-in-catch-callback-variable': 'error',
    },
  },
];

export default typescriptPrefer;
