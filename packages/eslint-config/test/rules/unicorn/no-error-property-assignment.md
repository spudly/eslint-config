# Rule: unicorn/no-error-property-assignment

## Rule Description

Forbids assigning to properties of a built-in error instance after construction, such as setting .name on a value created with new Error; pass the information to the constructor instead.

## Configuration

```js
{
  // ...
  'unicorn/no-error-property-assignment': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const error = new Error('x');
error.name = 'Boom';
```

## Good

```js
const error = new Error('Boom');
```
