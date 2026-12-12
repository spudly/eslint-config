# Rule: unicorn/no-unnecessary-splice

## Rule Description

Forbids splice calls that are equivalent to a simpler operation, such as splice with arguments that make it a plain push or a no-op.

## Configuration

```js
{
  // ...
  'unicorn/no-unnecessary-splice': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
items.splice(items.length, 0, item);
```

## Good

```js
items.push(item);
```
