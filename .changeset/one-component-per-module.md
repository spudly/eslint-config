---
'@spudly/eslint-config': minor
---

Add the `one-component-per-module/one-component-per-module` rule to the
`react` export (issue #77): a module may export at most one React
component, and the module (file) must be named after the component it
exports, flagged at `warn` (promoting to `error` on/after 2027-01-04 per
the severity policy). Only exported components count — non-exported
helpers and re-exports (barrels) are fine — and barrel/index modules,
test files, and story files are exempt by default, with options
(`exemptIndexFiles`, `exemptTestFiles`, `exemptStoryFiles`,
`checkFileName`) to switch each treatment off. Component detection is
shared with the `component-declaration` rule (#76) through a new
internal `react-component-detection` module.
