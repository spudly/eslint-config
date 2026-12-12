# Rule: unicorn/no-multiple-promise-resolver-calls

## Rule Description

Forbids calling a Promise executor's resolve or reject more than once along paths the rule can see, since later calls are silently ignored.

## Configuration

```js
{
  // ...
  'unicorn/no-multiple-promise-resolver-calls': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const promise = new Promise(resolve => {
  resolve(1);
  resolve(2);
});
```

## Good

```js
const promise = new Promise(resolve => {
  resolve(1);
});
```
