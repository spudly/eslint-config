# Rule: unicorn/prefer-abort-signal-timeout

## Rule Description

Prefers AbortSignal.timeout over creating an AbortController and scheduling its abort with setTimeout.

## Configuration

```js
{
  // ...
  'unicorn/prefer-abort-signal-timeout': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function load() {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), 1000);
  return fetch(url, {signal: controller.signal});
}
```

## Good

```js
function load() {
  return fetch(url, {signal: AbortSignal.timeout(1000)});
}
```
