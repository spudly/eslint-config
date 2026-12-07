# Rule: @typescript-eslint/no-unnecessary-type-parameters

## Rule Description

Forbids type parameters that are used only once in a function's signature, since a parameter nothing else relates to constrains nothing — the value could simply be typed directly or as `unknown`.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-unnecessary-type-parameters': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run<T>(value: T): string {
  return 'done';
}
```

## Good

```js
export function run<T>(value: T): T {
  return value;
}
```
