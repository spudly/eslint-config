# Rule: unicorn/no-invalid-boolean-attribute-value

## Rule Description

Disallows invalid values for HTML boolean attributes, which are true by presence regardless of their value.

## Configuration

```js
{
  // ...
  'unicorn/no-invalid-boolean-attribute-value': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const el = document.createElement('input');
el.setAttribute('disabled', 'yes');
```

## Good

```js
const el = document.createElement('input');
el.setAttribute('disabled', '');
```
