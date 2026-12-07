# Rule: @typescript-eslint/restrict-template-expressions

## Rule Description

Restricts the values that may be interpolated into a template literal to strings and the other allowed primitive forms, since interpolating a value such as a symbol silently stringifies it in a way the author may not have intended.

## Configuration

```js
{
  // ...
  '@typescript-eslint/restrict-template-expressions': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(value: symbol) {
  return `value: ${value}`;
}
```

## Good

```js
export function run(value: string) {
  return `value: ${value}`;
}
```
