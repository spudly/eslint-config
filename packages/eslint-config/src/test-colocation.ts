import type {Linter} from 'eslint';

import testColocationPlugin from './test-colocation-plugin.js';

/**
 * Test colocation: test files sit next to the file they test and
 * share its exact base name. Folded into the `base` export at
 * 'warn'; see `test-colocation-plugin.ts` and
 * docs/plugin-rationale.md for the full convention.
 */
const testColocation: Linter.Config[] = [
  {
    plugins: {'test-colocation': testColocationPlugin},
    rules: {'test-colocation/exact-base-name': 'warn'},
  },
];

export default testColocation;
