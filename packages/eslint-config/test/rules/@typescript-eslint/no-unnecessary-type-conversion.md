# Rule: @typescript-eslint/no-unnecessary-type-conversion

## Rule Description

Forbids converting a value to the type it already has — such as calling `String()` on a string or unary `+` on a number — since the conversion does nothing and suggests the value's type is other than it is.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unnecessary-type-conversion': 'error',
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
  const text = String(value);
  return text;
}
```

## Good

```js
export function run(value: number) {
  const text = String(value);
  return text;
}
```
