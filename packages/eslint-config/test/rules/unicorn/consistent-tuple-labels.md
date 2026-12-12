# Rule: unicorn/consistent-tuple-labels

## Rule Description

Requires tuple type members to be either all labeled or all unlabeled, so tuple types read consistently.

## Configuration

```js
{
  // ...
  'unicorn/consistent-tuple-labels': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule operates on TypeScript tuple type annotations (TSTupleType), which require the TypeScript parser; the snippet harness lints fixture.ts with the base export's plain JS parser, so a tuple type annotation is a parse error here. Its enablement is covered by the check-rules audit and the composed-config enumeration.
