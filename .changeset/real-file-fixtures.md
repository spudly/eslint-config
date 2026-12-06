---
'@spudly/eslint-config': patch
---

Test harness: fixtures tagged `- Real file: yes` in their markdown
`## Test setup` section now have their Bad/Good snippets materialized
as real files in a temporary, gitignored in-package project and are
linted via their real on-disk paths, so type-aware rules can carry
behavior fixtures (issue #116). The pilot fixture covers
`@typescript-eslint/no-floating-promises`, including the node:test
exemption from issue #114; untagged fixtures keep the existing
virtual-file path untouched.
