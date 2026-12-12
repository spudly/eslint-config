import eslintCommentsPlugin from '@eslint-community/eslint-plugin-eslint-comments';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import type {Linter} from 'eslint';

import {baseCoreDesign} from './base-core-design.js';
import {baseCorePractices} from './base-core-practices.js';
import {baseCoreSuperseded} from './base-core-superseded.js';
import coverageIgnore from './coverage-ignore.js';
import importX from './import-x.js';
import maxCommentLines from './max-comment-lines.js';
import maxLinesPerFunction from './max-lines-per-function.js';
import maxTernaryDepth from './max-ternary-depth.js';
import requireColocatedFiles from './require-colocated-files.js';
import testColocation from './test-colocation.js';
import unicorn from './unicorn.js';

/**
 * Base config: everything every consuming repo shares, in one array —
 * core rules (split across base-core-*.ts, composed in order), the
 * JS-file re-enables, import-x, unicorn, CommonJS overrides,
 * eslint-comments and coverage-ignore discipline, and Prettier last.
 *
 * Directory-scoped groups stay out of `base` (no repo-layout globs
 * are baked in), and TypeScript is composed separately. Full
 * rationale: docs/config-rationale.md, "Base composition".
 */
const baseCore: Linter.Config[] = [
  {
    // Consumers that do not compose the `typescript` section have no
    // @typescript-eslint plugin registered, so inline eslint-disable
    // directives naming @typescript-eslint/* rules suppress nothing for
    // them; don't fail --max-warnings 0 on those directives. Consumers
    // that do compose `typescript` get live directives again.
    linterOptions: {reportUnusedDisableDirectives: 'off'},
  },

  ...baseCoreDesign,
  ...baseCorePractices,
  ...baseCoreSuperseded,

  // ─── 1b. JS files — re-enable base rules superseded by @typescript-eslint ──
  // Section 1 turns these off because @typescript-eslint handles them for .ts
  // files. For .js/.cjs/.mjs files there is no TypeScript parser, so the base
  // ESLint rules must do the job.
  {
    files: ['**/*.{js,cjs,mjs}'],
    rules: {
      'default-param-last': 'error',
      'dot-notation': 'error', // warn since 2026-10-24; promoted to 'error' 2026-12-01 (issue #27)
      'max-params': ['error', {max: 4}],
      'no-array-constructor': 'error',
      'no-empty-function': 'error', // warn since 2026-10-24; promoted to 'error' 2026-12-01 (issue #27)
      'no-implied-eval': 'error',
      'no-redeclare': 'error',
      'no-throw-literal': 'error',
      'no-undef': 'error',
      'no-unused-expressions': 'error',
      'no-unused-vars': 'error',
      'prefer-promise-reject-errors': 'error',
      'require-await': 'error',
    },
  },

  // ─── 1c. Test files — exempt from the line-count rules (issue #29) ───────
  // Line limits on tests push splits that add friction without
  // protecting production code, so the exemption lives in `base` for
  // every consumer, whatever test framework they run. The globs are
  // exactly the test-file patterns the `jest` export uses. Non-test
  // files keep the section-1 limits unchanged. Full rationale:
  // docs/config-rationale.md, "Base composition".
  {
    files: [
      '**/*.test.{ts,js,tsx,jsx,cjs}',
      '**/*.spec.{ts,js}',
      '**/jest.setup.{ts,js,cjs}',
      '**/jest.env.{ts,js}',
      '**/jest.setupEnv.{ts,js}',
      '**/__tests__/**/*.{ts,tsx,js,jsx}',
    ],
    rules: {
      'max-lines': 'off',
      'max-lines-per-function': 'off',
      'spudly/max-lines-per-function': 'off',
    },
  },
];

/**
 * CommonJS config-file overrides (section 4a of the source config).
 *
 * Metro, Babel, and Jest config files use CommonJS (`require` /
 * `module.exports`); Node globals cover `require`, `module`, and
 * `process` here. Internal to `base`: it must come AFTER the
 * import-x and unicorn sections, which is why `base` is composed
 * at the bottom of this file rather than being a single literal.
 */
const commonjsOverrides: Linter.Config[] = [
  {
    files: ['**/*.cjs'],
    languageOptions: {globals: globals.node},
    rules: {'import-x/no-commonjs': 'off', 'unicorn/prefer-module': 'off'},
  },
];

const eslintComments: Linter.Config[] = [
  // ─── 11. eslint-comments — require a reason on every inline disable ────────
  // Enforces `// eslint-disable-next-line rule -- reason` so suppressions are
  // always self-documenting. Applies everywhere.
  {
    plugins: {'eslint-comments': eslintCommentsPlugin},
    rules: {
      'eslint-comments/disable-enable-pair': 'off', // targeted next-line disables don't need a matching enable
      'eslint-comments/no-aggregating-enable': 'off', // not using block-level enables
      'eslint-comments/no-duplicate-disable': 'error',
      'eslint-comments/no-restricted-disable': 'off', // no restricted rules
      'eslint-comments/no-unlimited-disable': 'off', // unicorn/no-abusive-eslint-disable already requires rule names
      'eslint-comments/no-unused-enable': 'error',
      'eslint-comments/no-use': 'off', // disables are allowed; we just require descriptions
      'eslint-comments/require-description': 'error', // every disable must explain why -- like this
    },
  },
];

/**
 * The shared base, composed in the promised order: core, import-x,
 * unicorn, CommonJS overrides (after import-x/unicorn),
 * eslint-comments, coverage-ignore, max-comment-lines,
 * max-lines-per-function, max-ternary-depth, Prettier last.
 */
const base: Linter.Config[] = [
  ...baseCore,
  ...importX,
  ...unicorn,
  ...commonjsOverrides,
  ...eslintComments,
  ...coverageIgnore,
  ...testColocation,
  ...requireColocatedFiles,
  ...maxCommentLines,
  ...maxLinesPerFunction,
  ...maxTernaryDepth,
  // --- 13. Prettier -- last, disables formatting conflicts ---
  prettier,
];

export default base;
