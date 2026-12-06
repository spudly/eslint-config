import type {Linter} from 'eslint';

import spudlyPlugin from './spudly-plugin.js';

/**
 * No direct Tamagui stacks in scoped files (issue #89;
 * design-system #746): a standalone export (NOT folded into
 * `react`) that deliberately carries NO `files:` globs —
 * attach your own paths when spreading it, e.g.
 * `.map(block => ({...block, files: [...]}))`. Semantics,
 * consumption, and severity ('warn'; promote on/after
 * 2027-01-05): `docs/plugin-rationale.md`.
 */
const noDirectStacks: Linter.Config[] = [
  {
    plugins: {spudly: spudlyPlugin},
    rules: {'spudly/no-direct-stacks': 'warn'},
  },
];

export default noDirectStacks;
