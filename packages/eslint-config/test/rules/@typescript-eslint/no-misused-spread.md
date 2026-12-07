# Rule: @typescript-eslint/no-misused-spread

## Rule Description

Forbids spreading values that are not safely spreadable — such as promises, which spread into an empty result instead of their resolved value — so a missing `await` cannot silently produce empty data.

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
  const values = [...loadValues()];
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
