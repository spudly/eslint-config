# Rule: unicorn/prefer-set-methods

## Rule Description

Prefers the Set methods such as union and intersection over manual loops that build the same result sets.

## Configuration

```js
{
  // ...
  'unicorn/prefer-set-methods': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const first = new Set([1, 2]);
const second = new Set([2, 3]);
const both = new Set([...first].filter(item => second.has(item)));
```

## Good

```js
const first = new Set([1, 2]);
const second = new Set([2, 3]);
const both = first.intersection(second);
```
