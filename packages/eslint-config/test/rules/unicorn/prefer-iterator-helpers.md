# Rule: unicorn/prefer-iterator-helpers

## Rule Description

Prefers iterator helper methods such as map and filter on iterators over converting to an array first when the iterator protocol helpers apply.

## Configuration

```js
{
  // ...
  'unicorn/prefer-iterator-helpers': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule only reports when it can prove the receiver is an iterator (rather than an array) materialized via spread or Array.from; that requires type information, and the snippet harness lints without a type-aware program. Its enablement is covered by the check-rules audit and the composed-config enumeration.
