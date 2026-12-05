# Rule: no-classname-outside-components/no-classname-outside-components

## Rule Description

Scoped files must not set `className`: styling belongs inside reusable components, and code outside them composes those components instead of applying classes directly. The consuming repo scopes the rule to its non-component files and carves out its component and test files through its own `ignores:`, since the export carries no `files:` globs of its own.

## Configuration

```js
{
  // ...
  'no-classname-outside-components/no-classname-outside-components': 'warn',
  // ...
}
```

## Test setup

- Export: noClassnameOutsideComponents
- File: fixture.js

## Bad

```js
export const Example = () => <div className="title" />;
```

## Good

```js
export const Example = () => <PageTitle title="Home" />;
```
