# Rule: @typescript-eslint/no-confusing-void-expression

## Rule Description

Forbids placing a void expression — such as a call to a function returning `void` — inside another expression like a `return` statement, since it reads as if a value flows where none exists; the call belongs in its own statement.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-confusing-void-expression': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
declare function logValue(value: string): void;

export function run(value: string) {
  return logValue(value);
}
```

## Good

```js
declare function logValue(value: string): void;

export function run(value: string) {
  logValue(value);
}
```
