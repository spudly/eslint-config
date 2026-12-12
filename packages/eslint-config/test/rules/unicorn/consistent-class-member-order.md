# Rule: unicorn/consistent-class-member-order

## Rule Description

Requires class members to appear in a consistent order (static fields, instance fields, constructor, then methods), so classes are scannable at a glance.

## Configuration

```js
{
  // ...
  'unicorn/consistent-class-member-order': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
class Widget {
  render() {
    return this.size;
  }

  size = 1;
}
```

## Good

```js
class Widget {
  size = 1;

  render() {
    return this.size;
  }
}
```
