# Rule: @typescript-eslint/only-throw-error

## Rule Description

Forbids throwing values that are not `Error` objects, since only errors carry a stack trace and the standard error shape that catch sites and tooling rely on.

## Configuration

```js
{
  // ...
  '@typescript-eslint/only-throw-error': 'error',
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
  throw message;
}
```

## Good

```js
export function run(message: string) {
  throw new Error(message);
}
```
