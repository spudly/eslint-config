---
'@spudly/eslint-config': minor
---

Add the `max-ternary-depth/max-ternary-depth` rule to the `base`
export (issue #100): ternaries may nest no more than 2 levels deep,
flagged at `warn` (promoting to `error` on/after 2027-01-04 per the
severity policy). Depth counts ConditionalExpressions nested inside
another ConditionalExpression's consequent or alternate, so an
else-if style chain in the alternate counts: `a ? x : b ? y : c ? z
: w` is depth 3, and the 5-deep chained ternary that prompted the
rule is flagged. The cap is configurable through the rule's `max`
option (default 2). Anything deeper must be rewritten as a function
with early return statements or a switch block.
