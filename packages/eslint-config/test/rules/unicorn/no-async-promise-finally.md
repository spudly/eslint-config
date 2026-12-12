# Rule: unicorn/no-async-promise-finally

## Rule Description

Forbids passing an async function to Promise#finally, whose returned promise is ignored, so rejections from the callback are silently lost.

## Configuration

```js
{
  // ...
  'unicorn/no-async-promise-finally': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
promise.finally(async () => {
  await cleanup();
});
```

## Good

```js
promise.finally(() => {
  cleanup();
});
```
