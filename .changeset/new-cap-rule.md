---
'@spudly/eslint-config': minor
---

Enable the core `new-cap` rule in the `base` export (issue #82) with its
default options (`newIsCap: true`, `capIsNew: true`) at `warn`
(promoting to `error` on/after 2027-01-04 per the severity policy).
Capitalized functions — classes, constructors, or React components —
must now be constructed with `new` and never called directly, so
`Person()` and component-shaped calls such as `Badge(props)` are
flagged, while `new Person()` and the exempt global built-in
conversions (`Number(x)`, `String(x)`, and the other built-ins the rule
exempts by design) pass. The rule was previously held `off` in `base`;
this is its general net, complementary to the component-specific
detection in the `react` export's rules (issue #75).
