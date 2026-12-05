---
'@spudly/eslint-config': minor
---

Add a standalone `coverageIgnore` export for the
`coverage-ignore/require-description` rule (issue #92), available from
the package root and as `@spudly/eslint-config/coverage-ignore`. The
rule implementation and its tests were ported from Eciperay's local
`eslint-rules/coverage-ignore-require-description.ts` in the original
2026-10-24 port and have shipped folded into `base` at `error` since
then; what was missing was a way to consume the rule on its own.
Eciperay consumes it today as its own standalone section 10 block
rather than through `base`, so the new export — the same config
array, at the same `error` severity, with no `files` glob — is what
lets Eciperay delete its local rule files and consume the rule from
this package directly. The rule stays folded into `base` unchanged,
and its markdown spec stays at
`test/rules/coverage-ignore/require-description.md`, the path this
repo's fixture harness derives the `coverage-ignore/require-description`
rule id from.
