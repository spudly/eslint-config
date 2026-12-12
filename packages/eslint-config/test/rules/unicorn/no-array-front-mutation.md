# Rule: unicorn/no-array-front-mutation

## Rule Description

Forbids mutating the front of an array with shift or unshift, which reindexes every element; use index access or a different structure instead.

## Configuration

```js
{
  // ...
  'unicorn/no-array-front-mutation': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
queue.shift();
```

## Good

```js
const [first, ...rest] = queue;
```
