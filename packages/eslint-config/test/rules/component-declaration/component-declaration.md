# Rule: component-declaration/component-declaration

## Rule Description

React function components must be declared as const arrow functions typed with FC<Props> — `export const GuestLead: FC<GuestLeadProps> = ({...}) => {...}` — so `function` declarations for components and untyped arrow components are flagged. A component is a PascalCase function whose own body returns JSX (or a declarator annotated FC); non-exported helper components are checked by default (the `onlyExported` option exempts them), while generic components, call-wrapped components (memo / forwardRef / HOC applications), and anonymous components are exempt, since FC<Props> cannot express them.

## Configuration

```js
{
  // ...
  'component-declaration/component-declaration': 'warn',
  // ...
}
```

## Test setup

- Export: react
- File: fixture.tsx

## Not snippet-testable

The rule's canonical form carries a TypeScript type annotation (`FC<GuestLeadProps>`), and this fixture harness lints snippets under the composed `react` export with ESLint's default JavaScript parser, which cannot parse TypeScript annotations at all — so neither the canonical Good snippet nor any typed case can be expressed here. Real behavior is covered by the dedicated tests in `test/componentDeclaration.test.ts`, which drive the rule through the typescript-eslint parser on TSX snippets (canonical form, function declarations, untyped and non-FC annotations, non-exported helpers, `onlyExported`, generics, and call-wrapped components).
