---
'@spudly/eslint-config': patch
---

Narrow `spudly/exact-base-name`'s directory scan: a source file now
reports only non-lintable orphan companions — snapshots under
`__snapshots__/` and `*.test.steps.md` files — keeping the
one-reporter-per-directory dedup (the alphabetically first source
file) for that narrower scan. Lintable companions (`.test.*`,
`.test.e2e.*`, `.stories.*`) are no longer reported from sibling
source files; they are reported only on the orphan file itself,
via the existing `orphanTest` path, when that file is linted.
