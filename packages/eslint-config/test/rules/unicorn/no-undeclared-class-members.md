# Rule: unicorn/no-undeclared-class-members

## Rule Description

Requires class members assigned through `this` to be declared as class fields, so a typo in a member name fails loudly instead of creating a stray property.

## Configuration

```js
{
  // ...
  'unicorn/no-undeclared-class-members': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
class Widget {
  show() {
    this.visible = true;
  }
}
```

## Good

```js
class Widget {
  visible = false;

  show() {
    this.visible = true;
  }
}
```
