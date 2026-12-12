# Rule: unicorn/prefer-aggregate-error

## Rule Description

Prefers a single AggregateError over throwing a plain Error when a guarded block throws after errors were collected, preserving every failure for the caller.

## Configuration

```js
{
  // ...
  'unicorn/prefer-aggregate-error': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule only reports when it can track a named error collection (errors/errorList/…) from its declaration, through catch-block pushes, to a guarded `throw new Error(...)` in the same scope — a multi-statement dataflow pattern the single-snippet harness does not reproduce (verified against the rule source during the #139 fixture work). Its enablement is covered by the check-rules audit and the composed-config enumeration.
