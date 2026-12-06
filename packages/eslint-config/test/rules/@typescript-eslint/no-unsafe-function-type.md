# Rule: @typescript-eslint/no-unsafe-function-type

## Rule Description

Forbids the global `Function` type, which accepts any callable with any signature and return type; a concrete function signature states what can actually be called.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unsafe-function-type': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export const handler: Function = () => 42;
```

## Good

```js
export const handler: () => number = () => 42;
```
