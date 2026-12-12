# Rule: unicorn/no-using-resource-escape

## Rule Description

Disallows returning or exporting a resource declared with using from its scope, where it would already be disposed.

## Configuration

```js
{
  // ...
  'unicorn/no-using-resource-escape': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function leak() {
  using resource = getResource();
  return resource;
}
```

## Good

```js
function work() {
  using resource = getResource();
  return resource.read();
}
```
