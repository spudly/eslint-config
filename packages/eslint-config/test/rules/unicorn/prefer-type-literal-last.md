# Rule: unicorn/prefer-type-literal-last

## Rule Description

Prefers union type literals ordered with literal types last in the patterns the rule checks, so named types read first.

## Configuration

```js
{
  // ...
  'unicorn/prefer-type-literal-last': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule operates on TypeScript union type nodes (TSTypeLiteral), which require the TypeScript parser; the snippet harness lints fixture.ts with the base export's plain JS parser, so a type alias is a parse error here. Its enablement is covered by the check-rules audit and the composed-config enumeration.
