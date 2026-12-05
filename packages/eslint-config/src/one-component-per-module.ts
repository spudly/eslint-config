import type {Linter} from 'eslint';

import oneComponentPerModulePlugin from './one-component-per-module-plugin.js';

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
    plugins: {'one-component-per-module': oneComponentPerModulePlugin},
    rules: {'one-component-per-module/one-component-per-module': 'warn'},
  },
];
