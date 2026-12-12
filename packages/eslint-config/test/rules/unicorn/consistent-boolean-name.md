# Rule: unicorn/consistent-boolean-name

## Rule Description

Requires boolean variables, parameters, and properties to start with an approved prefix such as is, has, or should, so their boolean nature reads at the use site.

## Configuration

```js
{
  // ...
  'unicorn/consistent-boolean-name': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const ready = value > 0;
```

## Good

```js
const isReady = value > 0;
```
