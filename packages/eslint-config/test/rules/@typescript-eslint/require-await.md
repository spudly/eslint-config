# Rule: @typescript-eslint/require-await

## Rule Description

Forbids `async` functions that contain no `await` expression, since the `async` marker promises asynchronous work the function never does and wraps its result in a promise for no reason.

## Configuration

```js
{
  // ...
  '@typescript-eslint/require-await': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export async function run() {
  return 'done';
}
```

## Good

```js
export async function run() {
  const result = await Promise.resolve('done');
  return result;
}
```
