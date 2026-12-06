# Rule: @typescript-eslint/no-unsafe-call

## Rule Description

Forbids calling a value of type `any` as a function, since an untyped call has no checked signature, arguments, or return type.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unsafe-call': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(value: any) {
  return value();
}
```

## Good

```js
export function run(value: () => number) {
  return value();
}
```
