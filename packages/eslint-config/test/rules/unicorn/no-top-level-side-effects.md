# Rule: unicorn/no-top-level-side-effects

## Rule Description

Forbids side effects at the top level of a module that has exports, so importing the module stays cheap and predictable; wrap startup work in an exported function.

## Configuration

```js
{
  // ...
  'unicorn/no-top-level-side-effects': [
    'warn',
    {checkUnknownCalls: true},
  ],
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
export const x = 1;
startServer();
```

## Good

```js
export function start() {
  startServer();
}
```
