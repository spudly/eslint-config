# Rule: @typescript-eslint/no-redundant-type-constituents

## Rule Description

Forbids type constituents in a union or intersection that are already covered by another constituent, such as a string literal inside `string`, since the redundant constituent adds noise without changing the type.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-redundant-type-constituents': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export type Label = string | 'active';

export function run(value: Label) {
  return value;
}
```

## Good

```js
export type Label = number | string;

export function run(value: Label) {
  return value;
}
```
