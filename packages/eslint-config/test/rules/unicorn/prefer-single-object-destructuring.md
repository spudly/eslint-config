# Rule: unicorn/prefer-single-object-destructuring

## Rule Description

Prefers combining multiple destructuring statements from the same object into a single pattern.

## Configuration

```js
{
  // ...
  'unicorn/prefer-single-object-destructuring': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule only reports on adjacent destructuring declarations whose shared source it can prove is one local const binding with compatible declaration kinds; reproducing that proof in a single snippet proved not possible in this harness (verified against the rule source during the #139 fixture work). Its enablement is covered by the check-rules audit and the composed-config enumeration.
