# Rule: unicorn/prefer-array-iterable-methods

## Rule Description

Prefers array iterable methods over converting iterables with Array.from first when the method exists on the value's own prototype chain as the rule detects it.

## Configuration

```js
{
  // ...
  'unicorn/prefer-array-iterable-methods': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule only reports when it can prove the receiver's type (for example a Map/Set/array whose .entries()/.keys() index or value is unused); that requires type information, and the snippet harness lints without a type-aware program. Its enablement is covered by the check-rules audit and the composed-config enumeration.
