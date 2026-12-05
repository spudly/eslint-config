import type {ESLint} from 'eslint';

import {createVisitors} from './no-source-reads-in-tests-visitors.js';

/**
 * Ban source reads in tests: source-string pins protect spelling,
 * not behavior, so tests should assert behavior instead. Flags
 * filesystem reads whose target statically resolves to a JS/TS
 * source file or source directory; `.d.ts` and `dist/` targets
 * are legitimate. Long form: docs/plugin-rationale.md.
 */
const noSourceReadsInTestsPlugin: ESLint.Plugin = {
  rules: {
    'no-source-reads-in-tests': {
      meta: {
        type: 'problem',
        docs: {
          description:
            'Test files must not read JS/TS source files: source-string pins protect spelling, not behavior. Convert the assertion to a behavioral or prop-capture test instead.',
        },
        messages: {
          sourceRead:
            "Tests must not read source files ('{{target}}'). Source-string pins protect spelling, not behavior — assert the behavior (rendering or prop-capture) instead.",
          dynamicSourceRead:
            'Tests must not read source files through a directory enumeration. Source-string pins protect spelling, not behavior — assert the behavior (rendering or prop-capture) instead.',
        },
        schema: [],
      },
      create(context) {
        return createVisitors(context);
      },
    },
  },
};

export default noSourceReadsInTestsPlugin;
