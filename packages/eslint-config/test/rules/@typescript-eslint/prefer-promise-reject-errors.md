# Rule: @typescript-eslint/prefer-promise-reject-errors

## Rule Description

Forbids rejecting a promise with a value that is not an `Error` object, since only errors carry a stack trace and the standard error shape that rejection handlers and tooling rely on.

## Configuration

```js
{
  // ...
  '@typescript-eslint/prefer-promise-reject-errors': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(message: string) {
  return Promise.reject(message);
}
```

## Good

```js
export function run(message: string) {
  return Promise.reject(new Error(message));
}
```
