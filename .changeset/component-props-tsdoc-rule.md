---
'@spudly/eslint-config': minor
---

Add the `component-props-tsdoc/component-props-tsdoc` rule to the
`react` export (issue #95): every property declared in an exported
React component's props type must carry a TSDoc block comment with a
non-empty description, flagged at `warn` (promoting to `error`
on/after 2027-01-05 per the severity policy). An empty comment or a
block containing only tags does not satisfy the rule. The props type
resolves syntactically in the same file — a named type alias or
interface, an inline object type, or an intersection of those, via
an `FC<Props>` annotation or the component function's typed first
parameter. Properties inherited through an interface `extends`
clause or an intersection's named-type member are checked where
they are declared, not re-flagged at every consumer, and an
imported props type is left to its own module.
