# Rule: unicorn/no-late-event-control

## Rule Description

Forbids attaching event controls in ways the rule detects as too late to affect the event, such as calling preventDefault after the event has already been handled asynchronously.

## Configuration

```js
{
  // ...
  'unicorn/no-late-event-control': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
async function onSubmit(event) {
  await save();
  event.preventDefault();
}
```

## Good

```js
function onSubmit(event) {
  event.preventDefault();
}
```
