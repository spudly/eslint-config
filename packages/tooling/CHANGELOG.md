# @spudly/tooling

## 0.2.1

### Patch Changes

- 9590ef9: Convert the packages' internal scripts from plain `.mjs` to TypeScript
  run with `tsx` (issue #87): `scripts/runTests.ts` in all three packages
  and `scripts/checkRules.ts` in `@spudly/eslint-config`. The `test` and
  `check-rules` npm scripts now invoke the `.ts` files via `tsx` (already
  a devDependency of each package); behavior is unchanged.

## 0.2.0

### Minor Changes

- f47ece8: Add `@spudly/tooling`, the shared developer-tooling package for the
  Spudly repos: affected-test discovery primitives (changed file to its
  colocated test files and affected workspaces), the standard
  actionlint invocation for changed workflow files, and a
  `check-drift` command that verifies a consumer repo carries the
  common check contract's required scripts and hook stages, failing
  with a named list of what is missing. This repo now dogfoods the
  contract names itself.
