# Rule: unicorn/prefer-path2d

## Rule Description

Prefers Path2D objects for canvas paths that are reused, instead of rebuilding the same path commands on every draw.

## Configuration

```js
{
  // ...
  'unicorn/prefer-path2d': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule only triggers on canvas 2D context call sequences it can trace to a getContext('2d') receiver in DOM code; the snippet harness has no DOM canvas implementation and the receiver pattern cannot be established in a plain snippet. Its enablement is covered by the check-rules audit and the composed-config enumeration.
