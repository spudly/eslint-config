# Rule: unicorn/no-useless-undefined

## Rule Description

Forbids explicitly returning, yielding, or passing `undefined` where omitting it means the same thing. In eslint-plugin-unicorn v81 a bare `return undefined` is kept in typed code without an explicit `void`/`undefined` return annotation (removing it would change the inferred return type to `void`), so this fixture exercises the still-useless `yield undefined` form instead.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-undefined': [
    'error',
    {checkArguments: true, checkArrowFunctionBody: true},
  ],
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
function* generate() {
  yield undefined;
}
```

## Good

```js
function* generate() {
  yield;
}
```
