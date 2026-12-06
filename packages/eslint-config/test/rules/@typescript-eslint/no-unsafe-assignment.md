# Rule: @typescript-eslint/no-unsafe-assignment

## Rule Description

Forbids assigning a value of type `any` to a variable, parameter, or property with a declared type, so untyped data cannot acquire a trusted type by assignment alone.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unsafe-assignment': 'error',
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
  const text: string = value;
  return text;
}
```

## Good

```js
export function run(value: string) {
  const text: string = value;
  return text;
}
```
