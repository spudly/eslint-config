# Rule: unicorn/no-invalid-temporal-arithmetic

## Rule Description

Disallows Temporal arithmetic that is statically known to be invalid, such as adding calendar units to a Temporal.Instant.

## Configuration

```js
{
  // ...
  'unicorn/no-invalid-temporal-arithmetic': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const later = Temporal.Instant.from('2024-01-01T00:00:00Z').add({days: 1});
```

## Good

```js
const later = Temporal.Instant.from('2024-01-01T00:00:00Z').add({hours: 24});
```
