# Rule: unicorn/class-reference-in-static-methods

## Rule Description

Requires static methods to reference their own class through `this` instead of repeating the class name, so subclassing and renaming stay correct.

## Configuration

```js
{
  // ...
  'unicorn/class-reference-in-static-methods': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
class Widget {
  static create() {
    return Widget.build();
  }

  static build() {
    return new Widget();
  }

  render() {
    return 1;
  }
}
```

## Good

```js
class Widget {
  static create() {
    return this.build();
  }

  static build() {
    return new this();
  }

  render() {
    return 1;
  }
}
```
