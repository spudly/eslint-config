# Rule: @typescript-eslint/prefer-nullish-coalescing

## Rule Description

Enforces using the nullish coalescing operator (`??`) instead of a logical OR (`||`) for a nullish fallback, since `||` also replaces legitimate falsy values such as an empty string or `0` while `??` only replaces `null` and `undefined`.

## Configuration

```js
{
  // ...
  '@typescript-eslint/prefer-nullish-coalescing': 'warn',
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
  return value || 'fallback';
}
```

## Good

```js
export function run(value: string | undefined) {
  return value ?? 'fallback';
}
```
