# Rule: @typescript-eslint/no-duplicate-type-constituents

## Rule Description

Forbids duplicate constituents in a union or intersection type, since repeating the same type adds no meaning and usually signals a copy-paste slip where a different constituent was intended.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-duplicate-type-constituents': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export type Value = string | string;
```

## Good

```js
export type Value = string | number;
```
