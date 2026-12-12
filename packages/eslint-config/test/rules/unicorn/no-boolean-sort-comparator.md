# Rule: unicorn/no-boolean-sort-comparator

## Rule Description

Forbids sort comparators that return a boolean instead of a number, which produces incorrect, engine-dependent ordering.

## Configuration

```js
{
  // ...
  'unicorn/no-boolean-sort-comparator': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
values.sort((a, b) => a > b);
```

## Good

```js
values.sort((a, b) => a - b);
```
