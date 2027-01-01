---
'@spudly/eslint-config': minor
---

Monthly `check-rules` currency run (2027-01-01, issue #2 process): the audit found two `@typescript-eslint` rules with no explicit entry, both new in the installed plugin version. Both are enabled at `'warn'` per the issue #27 severity policy (promote to `'error'` on/after 2027-02-01): `no-unsafe-operand` and `no-unused-destructure-type-properties`, in the `typescript` export. No deprecated or removed rules were found.
