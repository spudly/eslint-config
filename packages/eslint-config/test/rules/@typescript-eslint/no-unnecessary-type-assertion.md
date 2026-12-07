# Rule: @typescript-eslint/no-unnecessary-type-assertion

## Rule Description

Forbids type assertions that do not change the type of the expression, such as asserting a value to the type it already has, since the assertion is dead weight that misleads readers into thinking a conversion happens.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unnecessary-type-assertion': 'error',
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
  const text = value as string;
  return text;
}
```

## Good

```js
export function run(value: unknown) {
  const text = value as string;
  return text;
}
```
