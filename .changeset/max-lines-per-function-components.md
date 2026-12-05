---
'@spudly/eslint-config': minor
---

Replace the core `max-lines-per-function` rule in the `base` export with
the custom `max-lines-per-function/max-lines-per-function` rule (issue
#97): React components are now exempt from the 30-line function limit,
because a component's length is driven by its JSX markup, not by logic
complexity. The custom rule keeps the core rule's identical limit and
counting (max 30, `skipBlankLines`, `skipComments`) for every
non-component function — same findings on the same code — and lands at
`error`, since it strictly narrows the existing core `error` rule (it
only removes findings, never adds them). A component is a PascalCase
function whose own body returns JSX, or a PascalCase declarator
annotated `FC<...>` / `React.FC<...>`, using the detection shared with
the `component-declaration` and `one-component-per-module` rules; hooks
and all other functions stay under the limit, including a long helper in
the same file as a component. The core rule entry is now `off`
(superseded), the file-level `max-lines` (150) is unchanged, and the
test-file exemption (issue #29) and the `jest` / `node` export
exemptions now cover the custom rule as well. Consumers may have
`eslint-disable` comments for the core rule on components that are no
longer needed; they can be removed when adopting this release.
