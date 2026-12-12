# Rule: unicorn/no-shorthand-property-overrides

## Rule Description

Forbids CSS shorthand properties that silently override earlier longhand properties in the same declaration block.

## Configuration

```js
{
  // ...
  'unicorn/no-shorthand-property-overrides': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule inspects CSS declarations; this package's fixtures lint JavaScript/TypeScript snippets under the base export, which registers no CSS files, so no JS snippet can trigger it. Its enablement is covered by the check-rules audit and the composed-config enumeration.
