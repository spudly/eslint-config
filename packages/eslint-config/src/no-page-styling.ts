import type {Linter} from 'eslint';

import noPageStylingPlugin from './no-page-styling-plugin.js';

/**
 * No direct styling in scoped files: no Tamagui imports,
 * `className`, or inline `style`, so styling stays in reusable
 * components. A standalone export with no `files:` globs,
 * because the shared config must not bake in a repo layout —
 * consumers attach their own paths when spreading it.
 * Severity 'warn'. Long form: docs/plugin-rationale.md.
 */
const noPageStyling: Linter.Config[] = [
  {
    plugins: {'no-page-styling': noPageStylingPlugin},
    rules: {'no-page-styling/no-page-styling': 'warn'},
  },
];

export default noPageStyling;
