# Rule: no-void

## Rule Description

Forbids the `void` operator: discarding a value — above all a promise — with `void` hides exactly the unhandled result or rejection that handling code exists to surface, so promises must be awaited, returned, or given explicit error handling instead. With the default options (`allowAsStatement: false`), `void` is flagged in statements as well as in expressions.

## Configuration

```js
{
  // ...
  'no-void': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
async function doWork() {}
void doWork();
export const discarded = void doWork();
```

## Good

```js
async function doWork() {}
await doWork();
export const result = await doWork();
```
