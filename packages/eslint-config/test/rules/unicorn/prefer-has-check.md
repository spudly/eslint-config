# Rule: unicorn/prefer-has-check

## Rule Description

Prefers Map#has over comparing a Map#get result against undefined to test whether a key exists, which also handles keys stored with an undefined value.

## Configuration

```js
{
  // ...
  'unicorn/prefer-has-check': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
if (new Map().get(key) !== undefined) {
  run();
}
```

## Good

```js
const map = new Map();
const exists = map.has(key);
```
