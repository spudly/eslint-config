---
'@spudly/eslint-config': patch
---

Add real-file behavior fixtures for the final group of type-aware
rules — `@typescript-eslint/dot-notation`,
`@typescript-eslint/require-await`,
`@typescript-eslint/restrict-plus-operands`,
`@typescript-eslint/restrict-template-expressions`,
`@typescript-eslint/unbound-method`, and
`@typescript-eslint/use-unknown-in-catch-callback-variable` —
following the tagged markdown fixture pattern from #116 (issue
#124, final tranche). No enabled type-aware rule remains without a
real-file fixture after this tranche. No rule or config behavior
changes.
