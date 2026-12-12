# Rule: unicorn/prefer-single-array-predicate

## Rule Description

Prefers a single array predicate call with a combined callback over two calls to the same every/some method on the same array joined by the matching logical operator.

## Configuration

```js
{
  // ...
  'unicorn/prefer-single-array-predicate': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const ok = items.every(item => item.a) && items.every(item => item.b);
```

## Good

```js
const ok = items.every(item => item.a && item.b);
```
