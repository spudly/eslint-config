# @spudly/commitlint-config

## 0.2.1

### Patch Changes

- 9590ef9: Convert the packages' internal scripts from plain `.mjs` to TypeScript
  run with `tsx` (issue #87): `scripts/runTests.ts` in all three packages
  and `scripts/checkRules.ts` in `@spudly/eslint-config`. The `test` and
  `check-rules` npm scripts now invoke the `.ts` files via `tsx` (already
  a devDependency of each package); behavior is unchanged.

## 0.2.0

### Minor Changes

- 69f1055: Add `@spudly/commitlint-config`, the shared commitlint base for the
  Spudly repos: it wraps `@commitlint/config-conventional`, so consumers
  extend one shared conventional-commit contract and layer only their
  repo-specific rules (such as commit scopes) locally. This repo now
  dogfoods it via its root commitlint config and a commit-msg hook.
