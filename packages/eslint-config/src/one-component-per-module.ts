import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * One component per module: a module exports at most one React
 * component and is named after it. Only exported components
 * count; index, test, and story files are exempt by default and
 * each exemption is an option. Folded into the `react` export
 * at 'warn'. Long form: docs/plugin-rationale.md.
 */
export const oneComponentPerModule: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {spudly: spudlyPlugin},
    rules: {'spudly/one-component-per-module': 'warn'},
  },
];
