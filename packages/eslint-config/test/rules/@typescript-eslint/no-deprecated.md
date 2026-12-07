# Rule: @typescript-eslint/no-deprecated

## Rule Description

Forbids using a value, function, or type marked `@deprecated` in its JSDoc, since deprecated APIs are kept only for compatibility and may be removed or behave differently from their replacements.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-deprecated': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
/** @deprecated Use formatLabel instead. */
declare function oldLabel(value: string): string;

export function run(value: string) {
  return oldLabel(value);
}
```

## Good

```js
declare function formatLabel(value: string): string;

export function run(value: string) {
  return formatLabel(value);
}
```
