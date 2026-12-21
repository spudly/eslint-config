# Rule: unicorn/no-useless-override

## Rule Description

Forbids class method overrides that only forward all arguments to the superclass method, adding no behavior. In eslint-plugin-unicorn v81 the reported form is a single rest parameter forwarded as a spread, and TypeScript files are only reported when type information proves the signatures equivalent, so this fixture lints as JavaScript.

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
- File: fixture.js

## Bad

```js
class Child extends Base {
  render(...args) {
    return super.render(...args);
  }
}
```

## Good

```js
class Child extends Base {
  render(...args) {
    return super.render(...args) + '!';
  }
}
```
