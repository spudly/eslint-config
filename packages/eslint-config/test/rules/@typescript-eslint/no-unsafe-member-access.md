# Rule: @typescript-eslint/no-unsafe-member-access

## Rule Description

Forbids accessing a property on a value of type `any`, since the access is unchecked and the result silently stays `any`.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unsafe-member-access': 'error',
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
  return value.name;
}
```

## Good

```js
export function run(value: {name: string}) {
  return value.name;
}
```
