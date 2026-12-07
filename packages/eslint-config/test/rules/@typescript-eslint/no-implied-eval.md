# Rule: @typescript-eslint/no-implied-eval

## Rule Description

Forbids implied `eval()` through APIs such as `setTimeout` or `setInterval` called with a string argument, since the string is compiled as code at runtime with none of the checking a real function receives.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-implied-eval': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(code: string) {
  return setTimeout(code, 10);
}
```

## Good

```js
export function run(task: () => void) {
  return setTimeout(task, 10);
}
```
