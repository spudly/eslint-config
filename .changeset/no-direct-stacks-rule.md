---
'@spudly/eslint-config': minor
---

Add the `no-direct-stacks/no-direct-stacks` rule as a standalone
`noDirectStacks` export (issue #89), promoted from the design
system's local `eslintRules/noDirectStacks.mjs` (design-system
#746): layout composes through the Row/Col/Spacer primitives, so
JSX elements named `XStack` or `YStack` (including the member form,
e.g. `<Tamagui.XStack>`) and `styled()` derivations from them are
now flagged at `warn` (promoting to `error` on/after 2027-01-05 per
the severity policy). Type-only derivations, aliased stacks, and
`styled()` derivations from non-stack primitives are deliberately
not flagged. Like `noPageStyling`, the export is rules only — no
`files:` globs: the consuming repo attaches its own component,
view, page, and icon paths and states its allowlist (the Row/Col
primitives' own implementations, SearchField's retained styled
container) as its own off blocks, and a consumer already enforcing
the rule at `error`, like the design system, overrides the
severity in its own config when adopting.
