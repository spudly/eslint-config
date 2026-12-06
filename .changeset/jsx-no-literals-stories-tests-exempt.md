---
'@spudly/eslint-config': patch
---

Exclude Storybook stories (`**/*.stories.*`) and test files (`**/*.test.*`) from `jsx-no-literals/no-literals`: they are development fixtures, not shipped UI, so their literal copy does not need to flow through i18n. Non-story, non-test files are unaffected.
