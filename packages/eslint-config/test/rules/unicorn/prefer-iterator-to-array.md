# Rule: unicorn/prefer-iterator-to-array

## Rule Description

Prefers the iterator toArray helper over spreading an iterator into an array literal where the rule applies.

## Configuration

```js
{
  // ...
  'unicorn/prefer-iterator-to-array': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const list = [...items.values()];
```

## Good

```js
const list = items.values().toArray();
```
