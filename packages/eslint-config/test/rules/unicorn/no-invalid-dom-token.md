# Rule: unicorn/no-invalid-dom-token

## Rule Description

Disallows invalid DOM tokens, such as class names containing spaces, in DOMTokenList methods.

## Configuration

```js
{
  // ...
  'unicorn/no-invalid-dom-token': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
element.classList.add('active highlighted');
```

## Good

```js
element.classList.add('active', 'highlighted');
```
