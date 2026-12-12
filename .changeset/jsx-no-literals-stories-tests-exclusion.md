---
'@spudly/eslint-config': patch
---

Ship the `jsx-no-literals` stories/tests exclusion in the shared config (issue #143, promoting eciperay#1125): the `react` export now turns `spudly/no-literals` off for `**/*.stories.{ts,tsx,jsx}`, `**/*.test.{ts,tsx,js,jsx}`, `**/*.spec.{ts,tsx,js,jsx}`, and `**/__tests__/**/*.{ts,tsx,js,jsx}`, so consuming repos inherit the exclusion by version bump instead of wiring it locally. Source files are unaffected — the same literals still warn there.
