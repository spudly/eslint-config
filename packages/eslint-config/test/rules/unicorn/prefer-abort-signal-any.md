# Rule: unicorn/prefer-abort-signal-any

## Rule Description

Prefers AbortSignal.any over manually wiring multiple abort signals together with listeners.

## Configuration

```js
{
  // ...
  'unicorn/prefer-abort-signal-any': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule only reports on a full manual signal-forwarding pattern (an AbortController whose abort is wired from other signals' abort listeners across a statement list) that the single-snippet harness does not reproduce (verified against the rule source during the #139 fixture work). Its enablement is covered by the check-rules audit and the composed-config enumeration.
