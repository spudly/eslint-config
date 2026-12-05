# Rule: one-component-per-module/one-component-per-module

## Rule Description

A module exports at most one React component, and the module (file) is named after the component it exports — `GuestLead` lives in `GuestLead.tsx`. Only exported components count (non-exported helpers are fine, and re-exports define nothing, so barrels pass); barrel/index modules, test files, and story files are exempt by default, each exemption switchable via the rule's options (`exemptIndexFiles`, `exemptTestFiles`, `exemptStoryFiles`), and the file-name check can be turned off on its own with `checkFileName: false`.

## Configuration

```js
{
  // ...
  'one-component-per-module/one-component-per-module': 'warn',
  // ...
}
```

## Test setup

- Export: react
- File: GuestLead.tsx

## Bad

```js
export const GuestLead = () => <section />;
export const Badge = () => <span />;
```

## Good

```js
export const GuestLead = () => <section />;
```
