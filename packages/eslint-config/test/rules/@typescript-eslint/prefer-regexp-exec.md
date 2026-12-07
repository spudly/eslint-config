# Rule: @typescript-eslint/prefer-regexp-exec

## Rule Description

Enforces using `RegExp.prototype.exec()` instead of `String.prototype.match()` when the regular expression has no global flag, since `match` without the global flag behaves exactly like `exec` while `exec` states the single-match intent directly.

## Configuration

```js
{
  // ...
  '@typescript-eslint/prefer-regexp-exec': 'warn',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(text: string) {
  return text.match(/o+/);
}
```

## Good

```js
export function run(text: string) {
  return /o+/.exec(text);
}
```
