# Rule: @typescript-eslint/prefer-includes

## Rule Description

Enforces using `includes()` instead of comparing `indexOf()` against `-1` or `0` to test for the presence of a value, since `includes` reads as a boolean membership check and returns a boolean directly.

## Configuration

```js
{
  // ...
  '@typescript-eslint/prefer-includes': 'warn',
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
  return values.indexOf('ready') !== -1;
}
```

## Good

```js
export function run(values: string[]) {
  return values.includes('ready');
}
```
