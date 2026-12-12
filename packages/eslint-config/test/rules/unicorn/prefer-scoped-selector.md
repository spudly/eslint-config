# Rule: unicorn/prefer-scoped-selector

## Rule Description

Prefers :scope in element selector queries whose selector starts with a combinator-relative match, so the query cannot silently match outside the element's own subtree.

## Configuration

```js
{
  // ...
  'unicorn/prefer-scoped-selector': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
const button = panel.querySelector('div > button');
```

## Good

```js
const button = panel.querySelector(':scope > button');
```
