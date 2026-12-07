---
'@spudly/eslint-config': patch
---

Test coverage: tranche 1 of the type-aware fixture burn-down (issue
#124) migrates the `@typescript-eslint` no-unsafe family — eleven
rules from no-unsafe-argument through no-unsafe-unary-minus — to
tagged markdown fixtures (`- Real file: yes`), following the #116
pilot's shape: each fixture's Bad snippet triggers its rule and its
Good snippet does not, linted against the materialized real file in
the shared on-disk project. `@typescript-eslint/no-unsafe-type-assertion`
is 'off' in the typescript export, so it carries no fixture.
