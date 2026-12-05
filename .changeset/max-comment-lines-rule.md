---
'@spudly/eslint-config': minor
---

Add the `max-comment-lines/max-comment-lines` rule to the `base` export
(issue #84): no comment block may span more than 10 lines, flagged at
`warn` (promoting to `error` on/after 2027-01-04 per the severity
policy). A block comment (`/* ... */`, including JSDoc `/** ... */`) is
measured by its source span, and a run of consecutive standalone line
comments counts as one block, so splitting a long comment into `//`
lines does not evade the cap; a blank line, a code line, or a block
comment breaks a run, and trailing comments neither start nor continue
one. The cap is configurable through the rule's `max` option (default
10). Anything needing more than the cap belongs in markdown
documentation, not in code.
