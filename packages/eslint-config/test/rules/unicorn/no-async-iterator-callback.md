# Rule: unicorn/no-async-iterator-callback

## Rule Description

Disallows async callbacks in synchronous iterator helpers, whose returned promises are discarded by the helper.

## Configuration

```js
{
  // ...
  'unicorn/no-async-iterator-callback': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const big = [1, 2, 3].values().filter(async value => value > 1);
console.log([...big]);
```

## Good

```js
const big = [1, 2, 3].values().filter(value => value > 1);
console.log([...big]);
```
