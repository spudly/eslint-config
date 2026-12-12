# Rule: unicorn/require-array-sort-compare

## Rule Description

Requires an explicit compare function for Array#sort, since the default ordering converts elements to strings and sorts numbers lexicographically.

## Configuration

```js
{
  // ...
  'unicorn/require-array-sort-compare': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
values.sort();
```

## Good

```js
values.sort((a, b) => a - b);
```
