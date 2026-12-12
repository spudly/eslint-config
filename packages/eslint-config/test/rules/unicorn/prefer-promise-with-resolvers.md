# Rule: unicorn/prefer-promise-with-resolvers

## Rule Description

Prefers Promise.withResolvers over the deferred pattern of capturing resolve/reject from a new Promise executor.

## Configuration

```js
{
  // ...
  'unicorn/prefer-promise-with-resolvers': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
let resolvePromise;
const promise = new Promise(resolve => {
  resolvePromise = resolve;
});
```

## Good

```js
const {promise, resolve: resolvePromise} = Promise.withResolvers();
```
