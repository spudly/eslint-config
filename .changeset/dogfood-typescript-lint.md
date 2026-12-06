---
'@spudly/eslint-config': patch
---

Dogfood the restored `typescript` section in this repo's own root
config (issue #98): the repo's TypeScript sources are linted locally
for the first time, and this changeset covers the behavior-neutral
fixes the first lint pass produced in the package's own sources
(autofix-class changes only — no rule behavior changes). The
remaining findings are tracked as follow-up tranches on #98.
