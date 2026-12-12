# Rule: unicorn/prefer-simplified-conditions

## Rule Description

Prefers simplifying conditions the rule can prove equivalent to a shorter form, such as removing a double negation or a comparison against a boolean literal.

## Configuration

```js
{
  // ...
  'unicorn/prefer-simplified-conditions': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule only applies De Morgan simplification when it can prove the rewrite preserves evaluation semantics for the specific operand shapes involved; the plain operand shapes a snippet can express are conservatively declined (verified against the rule source during the #139 fixture work). Its enablement is covered by the check-rules audit and the composed-config enumeration.
