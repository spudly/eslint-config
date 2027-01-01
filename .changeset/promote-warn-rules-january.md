---
'@spudly/eslint-config': minor
---

Promote thirteen @typescript-eslint rules from `warn` to `error` under the issue #27 severity policy. The rules entered at `warn` on 2026-11-27 with the typescript section restoration (#67/#68) and passed their one-month promotion date on 2026-12-27: adjacent-overload-signatures, array-type, ban-tslint-comment, class-literal-property-style, consistent-generic-constructors, consistent-indexed-object-style, consistent-type-assertions, consistent-type-definitions, dot-notation, no-confusing-non-null-assertion, no-empty-function, no-inferrable-types, and non-nullable-type-assertion-style. Consumers still carrying violations of these rules will now fail lint.
