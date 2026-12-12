# Rule: unicorn/explicit-timer-delay

## Rule Description

Requires an explicit delay argument on setTimeout and setInterval calls, so the timing is visible instead of an implicit zero.

## Configuration

```js
{
  // ...
  'unicorn/explicit-timer-delay': ['warn', 'always'],
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const timer = globalThis.setTimeout(tick);
```

## Good

```js
const timer = globalThis.setTimeout(tick, 0);
```
