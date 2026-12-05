---
'@spudly/eslint-config': minor
---

Add the `no-classname-outside-components/no-classname-outside-components`
rule as a standalone `noClassnameOutsideComponents` export (issue #93),
promoted from Eciperay's local
`eslint-rules/no-classname-outside-components.ts` (section 10a of its
eslint.config.ts): `className` belongs inside reusable components, so
scoped files are flagged at `warn` (promoting to `error` on/after
2027-01-05 per the severity policy). Like `noPageStyling`, the export
is rules only — no `files:` globs: the consuming repo attaches its own
paths and states its carve-outs as its own `ignores:`. Eciperay keeps
its section 10a block shape (app/web TSX files, `src/components` and
test files carved out) and overrides the severity to `error` in its
own config when adopting; the local rule's filename gating moves into
that consumer scoping, so behavior in Eciperay is unchanged.
