# Rule: @typescript-eslint/prefer-string-starts-ends-with

## Rule Description

Enforces using `startsWith()` and `endsWith()` instead of comparing `indexOf()` (or a similar positional check) to test how a string begins or ends, since the dedicated methods state the check directly and return a boolean.

## Configuration

```js
{
  // ...
  '@typescript-eslint/prefer-string-starts-ends-with': 'warn',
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
  return text.indexOf('hello') === 0;
}
```

## Good

```js
export function run(text: string) {
  return text.startsWith('hello');
}
```
