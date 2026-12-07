# Rule: @typescript-eslint/no-mixed-enums

## Rule Description

Forbids enums whose members mix string and numeric initializers, since a mixed enum makes member types and runtime values inconsistent and easy to misuse; an enum should use one kind of initializer throughout.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-mixed-enums': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export enum Status {
  Active = 'active',
  Count = 1,
}

export function run() {
  return Status.Active;
}
```

## Good

```js
export enum Status {
  Active = 'active',
  Inactive = 'inactive',
}

export function run() {
  return Status.Active;
}
```
