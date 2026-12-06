import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * Test colocation: test files sit next to the file they test and
 * share its exact base name. Folded into the `base` export at
 * 'warn'; see `exact-base-name-rule.ts` and
 * docs/plugin-rationale.md for the full convention.
 */
const testColocation: Linter.Config[] = [
  {
    plugins: {spudly: spudlyPlugin},
    rules: {'spudly/exact-base-name': 'warn'},
  },
];

export default testColocation;
