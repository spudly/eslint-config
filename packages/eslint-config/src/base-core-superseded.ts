import type {Linter} from 'eslint';

/**
 * Core rules superseded by @typescript-eslint, plus style rules
 * handled by other means.
 *
 * Split out of `base.ts` so no file exceeds the max-lines limit:
 * `base` composes these section blocks in their original order, and
 * the composed export is unchanged. Full rationale for the core
 * rule set: docs/config-rationale.md, "Base composition".
 */
export const baseCoreSuperseded: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,js,jsx,cjs,mjs}'],
    rules: {
      // ── Rules superseded by @typescript-eslint equivalents ─────────────────
      // These are turned off because the @typescript-eslint versions are type-aware
      // and configured in section 2. Enabling both would cause duplicate reports.
      'camelcase': 'off', // superseded by @typescript-eslint/naming-convention
      'class-methods-use-this': 'off', // superseded by @typescript-eslint/class-methods-use-this
      'consistent-return': 'off', // superseded by @typescript-eslint/consistent-return
      'default-param-last': 'off', // superseded by @typescript-eslint/default-param-last
      'dot-notation': 'off', // superseded by @typescript-eslint/dot-notation
      'init-declarations': 'off', // superseded by @typescript-eslint/init-declarations
      'max-params': 'off', // superseded by @typescript-eslint/max-params (set to max: 4)
      'no-array-constructor': 'off', // superseded by @typescript-eslint/no-array-constructor
      'no-dupe-class-members': 'off', // superseded by @typescript-eslint/no-dupe-class-members
      'no-empty-function': 'off', // superseded by @typescript-eslint/no-empty-function
      'no-implied-eval': 'off', // superseded by @typescript-eslint/no-implied-eval
      'no-invalid-this': 'off', // superseded by @typescript-eslint/no-invalid-this
      'no-loop-func': 'off', // superseded by @typescript-eslint/no-loop-func
      'no-magic-numbers': 'off', // superseded by @typescript-eslint/no-magic-numbers
      'no-redeclare': 'off', // superseded by @typescript-eslint/no-redeclare
      'no-restricted-imports': 'off', // superseded by @typescript-eslint/no-restricted-imports
      'no-throw-literal': 'off', // superseded by @typescript-eslint/only-throw-error
      'no-undef': 'off', // superseded by TypeScript itself (more accurate than ESLint)
      'no-unused-private-class-members': 'off', // superseded by @typescript-eslint/no-unused-private-class-members
      'no-unused-vars': 'off', // superseded by @typescript-eslint/no-unused-vars
      'no-use-before-define': 'off', // superseded by @typescript-eslint/no-use-before-define
      'no-useless-constructor': 'off', // superseded by @typescript-eslint/no-useless-constructor
      'prefer-destructuring': 'off', // superseded by @typescript-eslint/prefer-destructuring
      'prefer-promise-reject-errors': 'off', // superseded by @typescript-eslint/prefer-promise-reject-errors

      // ── Complexity / style rules handled by other means ────────────────────
      'capitalized-comments': 'off', // too opinionated; comment style varies legitimately
      'complexity': 'off', // max-lines-per-function and max-lines enforce function simplicity
      'consistent-this': 'off', // we never use `this` (no class components, no OOP)
      'func-name-matching': 'off', // too opinionated; function naming is context-dependent
      'func-names': 'off', // arrow functions are anonymous by design; names come from assignment
      'func-style': 'off', // too opinionated; arrow functions are used by convention
      'id-denylist': 'off', // no specific identifier restrictions
      'id-length': 'off', // too opinionated; short names like `i`, `e`, `fn` are valid
      'id-match': 'off', // no naming pattern restrictions beyond what TypeScript enforces
      'max-classes-per-file': 'off', // no-restricted-syntax already bans all class declarations
      'max-depth': 'off', // max-lines-per-function enforces function complexity adequately
      'max-nested-callbacks': 'off', // async/await eliminates callback nesting in this project
      'max-statements': 'off', // max-lines-per-function is a better proxy for function complexity
      // warn since 2026-12-04; promotes to 'error' on/after 2027-01-04
      // (issue #27 severity policy, monthly promotion run; issue #82:
      // capitalized functions are classes, constructors, or components
      // — they must be constructed with `new`, never called directly;
      // the global built-in conversions (Number, String, ...) are
      // exempt by the rule itself when they reference the global)
      'new-cap': ['warn', {newIsCap: true, capIsNew: true}],
      'no-continue': 'off', // too opinionated; continue is sometimes cleaner than nested if
      'no-inline-comments': 'off', // inline comments above code are acceptable
      'no-lonely-if': 'off', // superseded by unicorn/no-lonely-if
      'no-negated-condition': 'off', // superseded by unicorn/no-negated-condition
      'no-nested-ternary': 'off', // superseded by unicorn/no-nested-ternary
      'no-restricted-exports': 'off', // no export restrictions beyond ES module conventions
      'no-restricted-globals': 'off', // no specific global variable restrictions
      'no-restricted-properties': 'off', // no specific property access restrictions
      'no-unassigned-vars': 'off', // TypeScript handles unused variable declarations
      'prefer-object-has-own': 'off', // Object.prototype.hasOwnProperty is explicit and familiar
    },
  },
];

export default baseCoreSuperseded;
