# Rule: unicorn/default-export-style

## Rule Description

Requires default-exported functions and classes to be declared inline with the export, rather than declared first and exported separately at the bottom.

## Configuration

```js
{
  // ...
  'unicorn/default-export-style': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function build() {
  return 1;
}

export default build;
```

## Good

```js
export default function build() {
  return 1;
}
```
