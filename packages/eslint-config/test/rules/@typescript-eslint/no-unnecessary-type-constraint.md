# Rule: @typescript-eslint/no-unnecessary-type-constraint

## Rule Description

Forbids constraining a type parameter to `unknown` or `any`, since every type already satisfies those constraints and the explicit constraint only pretends to restrict what the generic accepts.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unnecessary-type-constraint': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run<T extends unknown>(value: T) {
  return value;
}
```

## Good

```js
export function run<T extends string>(value: T) {
  return value;
}
```
