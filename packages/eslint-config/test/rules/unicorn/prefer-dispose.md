# Rule: unicorn/prefer-dispose

## Rule Description

Prefers explicit resource disposal with using declarations and Symbol.dispose over manual close calls in finally blocks the rule recognizes.

## Configuration

```js
{
  // ...
  'unicorn/prefer-dispose': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const resource = open();
try {
  use(resource);
} finally {
  resource[Symbol.dispose]();
}
```

## Good

```js
using resource = open();
use(resource);
```
