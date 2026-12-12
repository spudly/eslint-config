# Rule: unicorn/prefer-global-number-constants

## Rule Description

Prefers the global number constants (NaN, Infinity) over the same constants accessed through Number, keeping one spelling for them.

## Configuration

```js
{
  // ...
  'unicorn/prefer-global-number-constants': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const value = Number.NaN;
```

## Good

```js
const value = NaN;
```
