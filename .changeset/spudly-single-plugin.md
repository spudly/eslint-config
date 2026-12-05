---
'@spudly/eslint-config': major
---

Consolidate every custom rule into a single plugin named `spudly`
(issue #109). The per-rule plugins are removed; all custom rules are
now registered as `spudly/<rule-name>`:

- `coverage-ignore/require-description` → `spudly/require-description`
- `jsx-no-literals/no-literals` → `spudly/no-literals`
- `test-colocation/exact-base-name` → `spudly/exact-base-name`
- `component-declaration/component-declaration` → `spudly/component-declaration`
- `component-props-tsdoc/component-props-tsdoc` → `spudly/component-props-tsdoc`
- `max-comment-lines/max-comment-lines` → `spudly/max-comment-lines`
- `max-lines-per-function/max-lines-per-function` → `spudly/max-lines-per-function`
- `max-ternary-depth/max-ternary-depth` → `spudly/max-ternary-depth`
- `no-classname-outside-components/no-classname-outside-components` → `spudly/no-classname-outside-components`
- `no-create-element/no-create-element` → `spudly/no-create-element`
- `no-direct-stacks/no-direct-stacks` → `spudly/no-direct-stacks`
- `no-margin-spacing/no-margin-spacing` → `spudly/no-margin-spacing`
- `no-page-styling/no-page-styling` → `spudly/no-page-styling`
- `no-source-reads-in-tests/no-source-reads-in-tests` → `spudly/no-source-reads-in-tests`
- `one-component-per-module/one-component-per-module` → `spudly/one-component-per-module`

Rule behavior is unchanged; only the registration namespace moved.
Consumers referencing the old rule IDs must rename them.
