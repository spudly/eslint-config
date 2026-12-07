# Rule: @typescript-eslint/non-nullable-type-assertion-style

## Rule Description

Prefers a non-null assertion over a type assertion that only removes `null` or `undefined` from a value's type, since the assertion operator states exactly that intent without naming a type that could drift from the value's real type.

## Configuration

```js
{
  // ...
  '@typescript-eslint/non-nullable-type-assertion-style': 'warn',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(value: string | undefined) {
  return (value as string).length;
}
```

## Good

```js
export function run(value: string | undefined) {
  if (value === undefined) {
    return 0;
  }
  return value.length;
}
```
