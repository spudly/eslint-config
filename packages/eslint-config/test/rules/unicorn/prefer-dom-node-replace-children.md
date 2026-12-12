# Rule: unicorn/prefer-dom-node-replace-children

## Rule Description

Prefers Node#replaceChildren over clearing children with innerHTML assignment or remove loops in DOM code.

## Configuration

```js
{
  // ...
  'unicorn/prefer-dom-node-replace-children': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
element.innerHTML = '';
element.append(child);
```

## Good

```js
element.replaceChildren(child);
```
