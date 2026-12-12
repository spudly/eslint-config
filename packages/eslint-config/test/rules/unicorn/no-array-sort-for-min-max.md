# Rule: unicorn/no-array-sort-for-min-max

## Rule Description

Forbids sorting an array only to read its first or last element for a minimum or maximum; Math.min/Math.max or a single pass is cheaper and clearer.

## Configuration

```js
{
  // ...
  'unicorn/no-array-sort-for-min-max': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const smallest = [...values].sort((a, b) => a - b)[0];
```

## Good

```js
const smallest = Math.min(...values);
```
