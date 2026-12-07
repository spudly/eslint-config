# Rule: @typescript-eslint/no-unsafe-return

## Rule Description

Forbids returning a value of type `any` from a function with a declared return type, so untyped data cannot leave a function wearing a trusted type.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unsafe-return': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(value: any): string {
  return value;
}
```

## Good

```js
export function run(value: string): string {
  return value;
}
```
