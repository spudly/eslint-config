# Rule: unicorn/prefer-map-from-entries

## Rule Description

Prefers building a Map from Object.entries (or a direct entries iterable) over setting keys one by one in a loop.

## Configuration

```js
{
  // ...
  'unicorn/prefer-map-from-entries': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule only reports when every reference to an Object.fromEntries result is a map-style operation it can rewrite; reproducing its full reference analysis in a single snippet proved not possible in this harness (verified against the rule source during the #139 fixture work). Its enablement is covered by the check-rules audit and the composed-config enumeration.
