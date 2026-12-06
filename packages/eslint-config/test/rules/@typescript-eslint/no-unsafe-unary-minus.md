# Rule: @typescript-eslint/no-unsafe-unary-minus

## Rule Description

Forbids applying unary minus to a value whose type is not `number` or `bigint`, since negating a string, object, or `any` value produces `NaN` or throws instead of a checked numeric result.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unsafe-unary-minus': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(value: string) {
  return -value;
}
```

## Good

```js
export function run(value: number) {
  return -value;
}
```
