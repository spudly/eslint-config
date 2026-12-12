# Rule: unicorn/prefer-temporal-conversion

## Rule Description

Prefers the direct Temporal conversion methods over round-tripping one Temporal type through another type's from method.

## Configuration

```js
{
  // ...
  'unicorn/prefer-temporal-conversion': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const pdt = Temporal.PlainDateTime.from('2024-01-01T10:00');
const pd = Temporal.PlainDate.from(pdt);
```

## Good

```js
const pdt = Temporal.PlainDateTime.from('2024-01-01T10:00');
const pd = pdt.toPlainDate();
```
