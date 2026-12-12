# Rule: unicorn/prefer-number-is-safe-integer

## Rule Description

Prefers Number.isSafeInteger over Number.isInteger, since an integer check almost always also needs the value to be exactly representable.

## Configuration

```js
{
  // ...
  'unicorn/prefer-number-is-safe-integer': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const safe = Number.isInteger(value);
```

## Good

```js
const safe = Number.isSafeInteger(value);
```
