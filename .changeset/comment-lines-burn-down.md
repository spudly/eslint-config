---
'@spudly/eslint-config': patch
---

Move the long header explanations of the component-props-tsdoc,
no-classname-outside-components, no-direct-stacks, and
no-margin-spacing rules (and the coverage-ignore wrapper) out of
the source files into `docs/plugin-rationale.md` and
`docs/config-rationale.md`, leaving short headers with pointers.
No rule or config behavior changes — this clears every
`spudly/max-comment-lines` warning in the repo (issue #98,
tranche 5).
