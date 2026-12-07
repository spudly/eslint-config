# Rule: @typescript-eslint/no-array-delete

## Rule Description

Forbids using the `delete` operator on an array element, since it leaves a hole in the array without changing its length; removing an element with `splice` states the intent and keeps the array dense.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-array-delete': 'error',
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
  delete values[0];
  return values;
}
```

## Good

```js
export function run(values: string[]) {
  values.splice(0, 1);
  return values;
}
```
