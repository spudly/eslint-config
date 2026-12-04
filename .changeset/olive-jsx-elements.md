---
'@spudly/eslint-config': minor
---

Add the `no-create-element/no-create-element` rule to the `react` export
(issue #75): component code must be written in JSX, so building React
elements with `React.createElement` / `createElement` calls is now
flagged at `warn` (promoting to `error` on/after 2027-01-04 per the
severity policy). Only callees provably bound to React's `createElement`
are flagged — other libraries' `createElement` factories and other
objects' `createElement` methods are left alone. Legitimate
non-component uses (test utilities, render helpers that cannot be JSX)
are exempted through the rule's `allowFiles` / `allowFunctions`
options, which the consuming repo states in its own config.
