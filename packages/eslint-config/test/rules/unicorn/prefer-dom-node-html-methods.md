# Rule: unicorn/prefer-dom-node-html-methods

## Rule Description

Prefers the DOM getHTML/setHTML methods over innerHTML access where the rule applies, using the newer sanitizer-aware API.

## Configuration

```js
{
  // ...
  'unicorn/prefer-dom-node-html-methods': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const html = element.innerHTML;
```

## Good

```js
const html = element.getHTML();
```
