---
'@spudly/eslint-config': minor
---

Add `spudly/require-colocated-files`, folded into the `base`
export at `'warn'`: every non-test source module must have a
colocated unit test (`<name>.test.<ext>`, with the established
`.test.e2e.<ext>` and `.spec.<ext>` conventions counting), and
every component module must additionally have a colocated
Storybook story (`<name>.stories.<ext>`). Test/story files,
pure type-only modules, and pure re-export modules are exempt;
platform-specific modules share the base module's siblings.
Options are the `tests` and `stories` toggles and an `ignore`
array of path globs for a host's current gap list.
