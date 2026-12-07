# Rule: @typescript-eslint/prefer-find

## Rule Description

Enforces using `Array.prototype.find()` instead of `Array.prototype.filter()` followed by `[0]` when looking for a single matching element, since `find` states the intent directly and stops at the first match.

## Configuration

```js
{
  // ...
  '@typescript-eslint/prefer-find': 'warn',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export function run(values: number[]) {
  const first = values.filter(value => value > 2)[0];
  return first;
}
```

## Good

```js
export function run(values: number[]) {
  const first = values.find(value => value > 2);
  return first;
}
```
