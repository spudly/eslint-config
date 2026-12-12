# Rule: unicorn/prefer-short-arrow-method

## Rule Description

Prefers an arrow function property over an object method whose body is a single return statement, keeping one-line behaviors in the short form.

## Configuration

```js
{
  // ...
  'unicorn/prefer-short-arrow-method': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const handlers = {
  onClick(event) {
    return use(event);
  },
};
```

## Good

```js
const handlers = {
  onClick: event => use(event),
};
```
