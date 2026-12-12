---
'@spudly/eslint-config': minor
---

Reconcile the shared config for eslint-plugin-unicorn v80 (Dependabot bump from v73, PR #147), per Stephen's 2026-12-12 rule-reconciliation directive. The 36 new JS rules in v80 are enabled at `'warn'` in a new `unicorn-v80` block (auto-upgrade to `'error'` on 2027-01-12 per the new-rule severity process). Six more new v80 rules are language-only (JSON/CSS/Markdown/data-file languages this package does not ship a language plugin for) and are explicitly `'off'` with that rationale, since enabling them makes ESLint reject the config for consumers without the matching language plugin. The deprecated `unicorn/no-unused-array-method-return` (`'off'`) is carried to its v80 successor `unicorn/no-unused-builtin-method-return` at the same severity, and `unicorn/prefer-explicit-viewport-units` is removed: v80 moved it out of the plugin to `eslint-cssicorn`, which this package does not compose.
