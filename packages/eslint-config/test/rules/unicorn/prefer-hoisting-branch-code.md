# Rule: unicorn/prefer-hoisting-branch-code

## Rule Description

Prefers hoisting code shared by both branches of a conditional out of the branches, so the common work is written once.

## Configuration

```js
{
  // ...
  'unicorn/prefer-hoisting-branch-code': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
if (ready) {
  log('start');
  run();
} else {
  log('start');
  stop();
}
```

## Good

```js
log('start');
if (ready) {
  run();
} else {
  stop();
}
```
