---
'@spudly/eslint-config': minor
---

Add the `component-declaration/component-declaration` rule to the `react`
export (issue #76): React function components must be declared as
`export const Name: FC<NameProps> = ({...}) => {...}` — a `const`
declaration, an arrow function, and an `FC<Props>` annotation — so
`function` declarations for components and untyped arrow components are
now flagged at `warn` (promoting to `error` on/after 2027-01-04 per the
severity policy). Non-exported helper components are checked by default
(the `onlyExported` option exempts them); generic components,
call-wrapped components (`memo(...)`, `forwardRef(...)`, HOC
applications), and anonymous components are exempt, since `FC<Props>`
cannot express them.
