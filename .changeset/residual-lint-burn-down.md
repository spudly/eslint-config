---
'@spudly/eslint-config': patch
---

Clear the last three lint warnings when this repo lints its own
TypeScript sources (issue #98, residual burn-down): use nullish
coalescing (`??`) instead of logical or (`||`) for the
`sort-styles` rule's option defaults, and use
`String#includes()` instead of a literal `RegExp#test()` in the
max-ternary-depth test. No rule or config behavior changes for
valid inputs — this brings the repo's own lint to zero warnings.
