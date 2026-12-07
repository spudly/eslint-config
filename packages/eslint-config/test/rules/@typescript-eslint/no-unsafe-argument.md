# Rule: @typescript-eslint/no-unsafe-argument

## Rule Description

Forbids passing a value of type `any` (or an unsafe array/tuple element) as an argument to a parameter with a declared type, so untyped data cannot slip into typed APIs unchecked.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unsafe-argument': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
declare function takesText(value: string): void;

export function run(value: any) {
  takesText(value);
}
```

## Good

```js
declare function takesText(value: string): void;

export function run(value: string) {
  takesText(value);
}
```
