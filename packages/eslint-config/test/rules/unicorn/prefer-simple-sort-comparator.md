# Rule: unicorn/prefer-simple-sort-comparator

## Rule Description

Prefers a simple comparator expression over a comparator function body with branches that compute the same ordering by hand.

## Configuration

```js
{
  // ...
  'unicorn/prefer-simple-sort-comparator': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
values.sort((a, b) => {
  if (a < b) {
    return -1;
  }
  if (a > b) {
    return 1;
  }
  return 0;
});
```

## Good

```js
values.sort((a, b) => a - b);
```
