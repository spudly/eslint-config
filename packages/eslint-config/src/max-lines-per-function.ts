import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * Max lines per function (issue #97): the custom rule replaces
 * the core rule of the same name, keeping its exact limit and
 * counting for non-component functions while exempting React
 * components entirely. Folded into the `base` export (following
 * the max-comment-lines precedent) — not a standalone export.
 * The test-file exemption from base section 1c (issue #29) is
 * repeated here because this section composes after it.
 * Severity: 'error' — this strictly narrows the existing core
 * 'error' rule, so the issue #27 warn-month ramp does not apply.
 */
const TEST_FILE_GLOBS = [
  '**/*.test.{ts,js,tsx,jsx,cjs}',
  '**/*.spec.{ts,js}',
  '**/jest.setup.{ts,js,cjs}',
  '**/jest.env.{ts,js}',
  '**/jest.setupEnv.{ts,js}',
  '**/__tests__/**/*.{ts,tsx,js,jsx}',
];

const maxLinesPerFunction: Linter.Config[] = [
  {
    plugins: {spudly: spudlyPlugin},
    rules: {
      'spudly/max-lines-per-function': [
        'error',
        {max: 30, skipBlankLines: true, skipComments: true},
      ],
    },
  },
  {
    files: TEST_FILE_GLOBS,
    rules: {'spudly/max-lines-per-function': 'off'},
  },
];

export default maxLinesPerFunction;
