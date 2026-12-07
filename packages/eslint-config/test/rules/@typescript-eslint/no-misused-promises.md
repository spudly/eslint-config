# Rule: @typescript-eslint/no-misused-promises

## Rule Description

Forbids passing a promise-returning function where a void-returning function is expected (and using promises in conditionals), since the promise's rejections then go unhandled and its completion is silently ignored.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-misused-promises': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export async function loadValue(value: number) {
  return value;
}

export function run() {
  const values = [1, 2, 3];
  values.forEach(async value => {
    await loadValue(value);
  });
}
```

## Good

```js
export async function loadValue(value: number) {
  return value;
}

export async function run() {
  const values = [1, 2, 3];
  for (const value of values) {
    await loadValue(value);
  }
}
```
