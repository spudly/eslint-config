# Rule: unicorn/no-leading-empty-lines

## Rule Description

Disallows empty lines at the beginning of a file.

## Configuration

```js
{
  // ...
  'unicorn/no-leading-empty-lines': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule reports empty lines at the very start of a file, but the fixture parser trims leading and trailing whitespace from each fenced snippet (ruleDocs.ts extractFence), so a Bad snippet cannot retain the leading blank lines the rule exists to catch. Its enablement is covered by the check-rules audit and the composed-config enumeration.
