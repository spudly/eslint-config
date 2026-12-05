---
'@spudly/eslint-config': patch
'@spudly/commitlint-config': patch
'@spudly/tooling': patch
---

Convert the packages' internal scripts from plain `.mjs` to TypeScript
run with `tsx` (issue #87): `scripts/runTests.ts` in all three packages
and `scripts/checkRules.ts` in `@spudly/eslint-config`. The `test` and
`check-rules` npm scripts now invoke the `.ts` files via `tsx` (already
a devDependency of each package); behavior is unchanged.
