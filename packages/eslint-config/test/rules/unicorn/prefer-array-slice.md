# Rule: unicorn/prefer-array-slice

## Rule Description

Prefers Array#slice over Array#splice when the code only reads from the returned array (such as indexing into it), since splice also mutates the source array for no benefit.

## Configuration

```js
{
  // ...
  'unicorn/prefer-array-slice': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const first = items.splice(0)[0];
```

## Good

```js
const first = items.slice(0)[0];
```
