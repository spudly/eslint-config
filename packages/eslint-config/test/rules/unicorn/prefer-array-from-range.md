# Rule: unicorn/prefer-array-from-range

## Rule Description

Prefers Array.from with a length and mapping function to build a range, over manual loops or spread-and-map constructions the rule recognizes.

## Configuration

```js
{
  // ...
  'unicorn/prefer-array-from-range': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const range = [...Array(5).keys()];
```

## Good

```js
const range = Array.from({length: 5}, (_, index) => index);
```
