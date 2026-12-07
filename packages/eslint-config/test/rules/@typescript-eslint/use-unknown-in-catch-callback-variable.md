# Rule: @typescript-eslint/use-unknown-in-catch-callback-variable

## Rule Description

Requires the variable in a promise rejection (`catch`) callback to be typed `unknown` rather than a narrower type such as `Error`, since a promise can be rejected with any value and assuming its shape is unsound.

## Configuration

```js
{
  // ...
  '@typescript-eslint/use-unknown-in-catch-callback-variable': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(task: Promise<string>) {
  return task.catch((error: Error) => error.message);
}
```

## Good

```js
export function run(task: Promise<string>) {
  return task.catch((error: unknown) =>
    error instanceof Error ? error.message : 'failed',
  );
}
```
