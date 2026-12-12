# Rule: unicorn/require-proxy-trap-boolean-return

## Rule Description

Requires Proxy traps that must report success to return a boolean, since returning a truthy non-boolean throws in strict mode.

## Configuration

```js
{
  // ...
  'unicorn/require-proxy-trap-boolean-return': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const proxy = new Proxy(target, {
  set(object, key, value) {
    object[key] = value;
  },
});
```

## Good

```js
const proxy = new Proxy(target, {
  set(object, key, value) {
    object[key] = value;
    return true;
  },
});
```
