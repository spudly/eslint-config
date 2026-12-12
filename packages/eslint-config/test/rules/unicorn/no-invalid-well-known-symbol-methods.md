# Rule: unicorn/no-invalid-well-known-symbol-methods

## Rule Description

Forbids well-known Symbol methods whose shape contradicts their contract, such as an async Symbol.dispose (which must be synchronous) — Symbol.asyncDispose exists for the async form.

## Configuration

```js
{
  // ...
  'unicorn/no-invalid-well-known-symbol-methods': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
class Resource {
  async [Symbol.dispose]() {}
}
```

## Good

```js
class Resource {
  [Symbol.dispose]() {}
}
```
