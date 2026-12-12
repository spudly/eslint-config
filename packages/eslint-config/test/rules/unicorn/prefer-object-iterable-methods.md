# Rule: unicorn/prefer-object-iterable-methods

## Rule Description

Prefers the Object iterable method that directly yields what a keys-then-lookup (or similar) pipeline computes, such as Object.values over Object.keys(...).map(key => record[key]).

## Configuration

```js
{
  // ...
  'unicorn/prefer-object-iterable-methods': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const values = Object.keys(record).map(key => record[key]);
```

## Good

```js
const values = Object.values(record);
```
