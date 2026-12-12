# Rule: unicorn/no-unnecessary-string-trim

## Rule Description

Forbids trimming a whole string before a startsWith or endsWith check, where trimming only the relevant end (trimStart/trimEnd) is the precise operation.

## Configuration

```js
{
  // ...
  'unicorn/no-unnecessary-string-trim': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const ok = text.trim().startsWith('a');
```

## Good

```js
const ok = text.trimStart().startsWith('a');
```
