# Rule: @typescript-eslint/no-base-to-string

## Rule Description

Forbids calling `toString()` (or `toLocaleString()`) on a value whose type only inherits the base `Object` stringification, since the result is the useless `"[object Object]"` instead of information about the value.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-base-to-string': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(value: {name: string}) {
  return value.toString();
}
```

## Good

```js
export function run(value: {name: string}) {
  return value.name;
}
```
