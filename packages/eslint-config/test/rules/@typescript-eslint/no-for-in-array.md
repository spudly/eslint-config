# Rule: @typescript-eslint/no-for-in-array

## Rule Description

Forbids iterating an array with a `for...in` loop, since `for...in` yields indices as strings, skips holes, and can visit inherited enumerable properties; a counted loop or `for...of` states the iteration precisely.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-for-in-array': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(values: string[]) {
  const keys: string[] = [];
  for (const key in values) {
    keys.push(key);
  }
  return keys;
}
```

## Good

```js
export function run(values: string[]) {
  const keys: string[] = [];
  for (let index = 0; index < values.length; index += 1) {
    keys.push(String(index));
  }
  return keys;
}
```
