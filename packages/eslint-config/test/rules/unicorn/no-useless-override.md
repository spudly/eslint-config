# Rule: unicorn/no-useless-override

## Rule Description

Forbids class method overrides that only call the superclass method with the same arguments, adding no behavior.

## Configuration

```js
{
  // ...
  'unicorn/no-useless-override': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Bad

```js
class Child extends Base {
  render() {
    return super.render();
  }
}
```

## Good

```js
class Child extends Base {
  render() {
    return super.render() + '!';
  }
}
```
