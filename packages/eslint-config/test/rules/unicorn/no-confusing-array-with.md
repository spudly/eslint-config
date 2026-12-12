# Rule: unicorn/no-confusing-array-with

## Rule Description

Forbids confusing Array#with indexes — a negative index or an index taken from .length — since which element is replaced is easy to misread; use an explicit non-negative index.

## Configuration

```js
{
  // ...
  'unicorn/no-confusing-array-with': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const next = items.with(-1, replacement);
```

## Good

```js
const next = items.with(0, replacement);
```
