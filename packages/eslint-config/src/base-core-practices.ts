import type {Linter} from 'eslint';

/**
 * Core rules: best-practices rules.
 *
 * Split out of `base.ts` so no file exceeds the max-lines limit:
 * `base` composes these section blocks in their original order, and
 * the composed export is unchanged. Full rationale for the core
 * rule set: docs/config-rationale.md, "Base composition".
 */
export const baseCorePractices: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,js,jsx,cjs,mjs}'],
    rules: {
      // ── Best practices ─────────────────────────────────────────────────────
      'accessor-pairs': 'off', // only relevant for class-based setters/getters; no classes here
      'block-scoped-var': 'off', // we use const/let exclusively; var is prevented by no-var
      'curly': 'off', // too opinionated; Prettier handles brace formatting
      'default-case': 'off', // TypeScript exhaustiveness checking handles switch completeness
      'default-case-last': 'error', // default should come last in a switch statement
      'eqeqeq': 'error', // always use === / !==
      'grouped-accessor-pairs': 'off', // no class-based getters/setters
      'guard-for-in': 'off', // we use for...of; unicorn/no-for-loop prevents for...in on arrays
      'logical-assignment-operators': 'off', // too opinionated; ||=, &&=, ??= can obscure intent
      'no-alert': 'off', // React Native uses a different Alert API; no browser alert
      'no-bitwise': 'off', // bitwise operators are rare but sometimes legitimate
      'no-caller': 'error', // arguments.caller is deprecated and insecure
      'no-div-regex': 'off', // too opinionated; division-ambiguous regex is rare
      'no-else-return': 'off', // too opinionated; else after return aids readability sometimes
      'no-eq-null': 'off', // we use nullish coalescing and TypeScript null checks
      'no-eval': 'error', // eval is insecure and prevents optimisation
      'no-extend-native': 'error', // modifying built-in prototypes causes subtle bugs
      'no-extra-bind': 'error', // .bind() on a function that uses no `this` is pointless
      'no-extra-label': 'off', // we don't use labels
      'no-implicit-coercion': 'off', // too strict; !! and + coercions are common idioms
      'no-implicit-globals': 'off', // we use ESM; globals are not declared at the top level
      'no-iterator': 'error', // __iterator__ is deprecated
      'no-label-var': 'off', // we don't use labels
      'no-labels': 'off', // labels are not used; no-restricted-syntax can ban them if needed
      'no-lone-blocks': 'error', // unnecessary block statements add noise
      'no-multi-assign': 'off', // chained assignment is clear in some contexts
      'no-multi-str': 'error', // backslash-continuation strings are confusing; use template literals
      'no-new': 'off', // we don't instantiate classes; native constructors are fine
      'no-new-func': 'error', // new Function() is equivalent to eval; insecure
      'no-new-wrappers': 'error', // new String() / new Number() produce objects, not primitives
      'no-object-constructor': 'error', // new Object() is verbose; use {} instead
      'no-octal-escape': 'error', // octal escapes are deprecated; use unicode escapes
      'no-param-reassign': 'off', // too strict; reassigning parameters is sometimes valid
      'no-plusplus': 'off', // ++ and -- are acceptable
      'no-proto': 'error', // __proto__ is deprecated; use Object.getPrototypeOf
      'no-return-assign': 'error', // assignment in return is almost always a typo
      'no-script-url': 'off', // no HTML; javascript: URLs are not a concern
      'no-sequences': 'error', // comma operator is almost always a bug
      'no-shadow': 'off', // superseded by @typescript-eslint/no-shadow
      'no-ternary': 'off', // ternaries are useful; unicorn/no-nested-ternary limits depth
      'no-undef-init': 'error', // `let x = undefined` is redundant; use `let x`
      'no-undefined': 'off', // TypeScript types make undefined explicit; no need to ban the name
      'no-underscore-dangle': 'off', // too opinionated; _private conventions are common
      'no-unneeded-ternary': 'error', // `x === y ? true : false` → `x === y`
      'no-unused-expressions': 'off', // superseded by @typescript-eslint/no-unused-expressions
      'no-useless-assignment': 'off', // TypeScript/no-unused-vars handles unused assignments
      'no-useless-call': 'error', // fn.call(obj) when fn doesn't use `this` is pointless
      'no-useless-computed-key': 'error', // {'a': 1} when 'a' is a valid identifier → {a: 1}
      'no-useless-concat': 'error', // "a" + "b" can be written as "ab"
      'no-useless-rename': 'error', // `import {a as a}` → `import {a}`
      'no-useless-return': 'error', // return at the end of a void function is noise
      'no-var': 'error', // always use const or let
      // warn since 2026-12-05; promotes to 'error' on/after 2027-01-04
      // (issue #27 severity policy, monthly promotion run; issue #86:
      // void must not silence floating promises — handle them instead)
      'no-void': 'warn',
      'no-warning-comments': 'off', // TODO/FIXME comments are acceptable for tracking work
      'object-shorthand': 'error', // {a: a} → {a}
      'one-var': 'off', // too opinionated; separate declarations are often clearer
      'operator-assignment': 'off', // too opinionated; x = x + 1 vs x += 1 are both readable
      'prefer-arrow-callback': 'error', // use arrow functions for callbacks, not named functions
      'prefer-const': 'error', // use const when a variable is never reassigned
      'prefer-exponentiation-operator': 'error', // Math.pow(x, 2) → x ** 2
      'prefer-named-capture-group': 'off', // named capture groups are good practice but not required
      'prefer-numeric-literals': 'error', // parseInt("ff", 16) → 0xFF where applicable
      'prefer-object-spread': 'error', // Object.assign({}, x) → {...x}
      'prefer-regex-literals': 'off', // new RegExp() is sometimes needed for dynamic patterns
      'prefer-rest-params': 'error', // use ...args instead of the arguments object
      'prefer-spread': 'error', // fn.apply(null, args) → fn(...args)
      'prefer-template': 'error', // "hello " + name → `hello ${name}`
      'preserve-caught-error': 'error', // ensures the caught error variable is actually used
      'radix': 'error', // always pass a radix to parseInt
      'require-await': 'off', // superseded by @typescript-eslint/require-await
      'require-unicode-regexp': 'off', // unicode flag is not always needed
      'sort-imports': 'off', // handled by import-x/order
      'sort-keys': 'off', // too opinionated; logical grouping is preferable to alphabetical
      'sort-vars': 'off', // too opinionated
      'strict': 'off', // ESM uses strict mode implicitly
      'symbol-description': 'error', // Symbol() → Symbol('description') for debuggability
      'unicode-bom': 'error', // prevent byte-order-mark from appearing in source files
      'vars-on-top': 'off', // we use const/let; var is banned by no-var
      'yoda': 'off', // Prettier and TypeScript typing make yoda conditions rare and obvious
    },
  },
];
