# Rule: @typescript-eslint/no-misused-spread

## Rule Description

Forbids spreading values into an object literal where the spread silently loses data — such as a promise, which spreads as an empty object instead of its resolved value — so a missing `await` cannot go unnoticed.

## Configuration

```js
{
  // ...
  '@typescript-eslint/no-misused-spread': 'error',
  // ...
}
```

## Test setup

- Export: typescript
- File: fixture.ts
- Real file: yes

## Bad

```js
export async function loadValues() {
  return [1, 2, 3];
}

export function run() {
  const values = {...loadValues()};
  return values;
}
```

## Good

```js
export async function loadValues() {
  return [1, 2, 3];
}

export async function run() {
  const values = [...(await loadValues())];
  return values;
}
```
