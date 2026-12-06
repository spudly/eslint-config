import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * No `className` outside reusable components (issue #93): a
 * standalone export (NOT folded into `react`) that deliberately
 * carries NO `files:` globs — attach your own paths when
 * spreading it, e.g. `.map(block => ({...block, files: [...]}))`.
 * Semantics, consumption shape, and severity ('warn'; promote
 * on/after 2027-01-05): `docs/plugin-rationale.md`.
 */
const noClassnameOutsideComponents: Linter.Config[] = [
  {
    plugins: {spudly: spudlyPlugin},
    rules: {
      'spudly/no-classname-outside-components': 'warn',
    },
  },
];

export default noClassnameOutsideComponents;
