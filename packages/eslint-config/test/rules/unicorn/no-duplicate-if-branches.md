# Rule: unicorn/no-duplicate-if-branches

## Rule Description

Forbids if/else-if chains where two branches have identical bodies, which is usually a copy-paste error or dead duplication.

## Configuration

```js
{
  // ...
  'unicorn/no-duplicate-if-branches': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
if (a) {
  run();
} else if (b) {
  run();
}
```

## Good

```js
if (a || b) {
  run();
}
```
