---
'@spudly/eslint-config': minor
---

Enable the core `no-void` rule in the `base` export (issue #86) at
`warn` (promoting to `error` on/after 2027-01-04 per the severity
policy), and set `@typescript-eslint/no-floating-promises` in the
`typescript` export to `['warn', {ignoreVoid: false}]` (same promotion
date). The `void` operator must no longer discard promise return
values: `void somePromise()` previously silenced
`no-floating-promises` by default, hiding exactly the
unhandled-rejection risk that rule exists to surface. Promises must
now be awaited, returned, or given explicit error handling; during
the warn ramp, `void` promise sites warn through both rules instead
of erroring.
