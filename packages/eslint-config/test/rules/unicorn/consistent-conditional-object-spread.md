# Rule: unicorn/consistent-conditional-object-spread

## Rule Description

Requires conditional object spreads to use one consistent style; this config chooses the ternary form over the logical-AND form.

## Configuration

```js
{
  // ...
  'unicorn/consistent-conditional-object-spread': ['warn', 'ternary'],
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const options = {...(enabled && {retries: 3})};
```

## Good

```js
const options = {...(enabled ? {retries: 3} : {})};
```
