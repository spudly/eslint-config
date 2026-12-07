# Rule: @typescript-eslint/await-thenable

## Rule Description

Forbids awaiting a value that is not a thenable, since awaiting a plain value hides that no asynchronous work is happening and usually signals a missing promise or a mistaken `await`.

## Configuration

```js
{
  // ...
  '@typescript-eslint/await-thenable': 'error',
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
  const value = await 42;
  return value;
}
```

## Good

```js
export async function loadValue() {
  return 42;
}

export async function run() {
  const value = await loadValue();
  return value;
}
```
