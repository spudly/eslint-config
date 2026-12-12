# Rule: unicorn/prefer-then-catch

## Rule Description

Prefers a trailing catch over passing a rejection handler as the second argument to then, keeping the promise chain in the common shape.

## Configuration

```js
{
  // ...
  'unicorn/prefer-then-catch': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
promise.then(onOk, onError);
```

## Good

```js
promise.then(onOk).catch(onError);
```
