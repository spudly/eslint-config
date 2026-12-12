# Rule: unicorn/no-useless-delete-check

## Rule Description

Forbids checking the boolean result of a delete expression in sloppy patterns the rule recognizes as meaningless, since delete only fails in cases the check cannot act on.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-delete-check': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule only reports on an existence check that guards a delete of the same property within the same if-statement analysis; reproducing its exact guard/delete pairing in a single snippet proved not possible in this harness (verified against the rule source during the #139 fixture work). Its enablement is covered by the check-rules audit and the composed-config enumeration.
