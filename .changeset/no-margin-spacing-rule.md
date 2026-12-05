---
'@spudly/eslint-config': minor
---

Add the `no-margin-spacing/no-margin-spacing` rule as a standalone
`noMarginSpacing` export (issue #90), promoted from the design
system's local `eslintRules/noMarginSpacing.mjs` (design-system
#209): inter-item spacing belongs to the parent, so margin props
on elements and margin keys in style objects are now flagged at
`warn` (promoting to `error` on/after 2027-01-05 per the severity
policy). `marginTrim`, padding, gap, and positioning offsets are
deliberately not flagged. Like `noPageStyling`, the export is
rules only — no `files:` globs: the consuming repo attaches its
own widget, view, and page paths and states its exemptions
(story files) as its own off blocks, and a consumer already
enforcing the rule at `error`, like the design system, overrides
the severity in its own config when adopting.
