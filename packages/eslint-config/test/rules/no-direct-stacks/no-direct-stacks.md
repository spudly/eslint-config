# Rule: no-direct-stacks/no-direct-stacks

## Rule Description

Layout composes through the Row/Col/Spacer primitives, never through Tamagui's raw stacks: no JSX elements named `XStack` or `YStack` (including the member form) and no `styled()` derivations from them in scoped files. The consuming repo scopes the rule to its component/view/page/icon files and states its allowlist (the primitives' own implementations) as its own off blocks, since the export carries no `files:` globs of its own.

## Configuration

```js
{
  // ...
  'no-direct-stacks/no-direct-stacks': 'warn',
  // ...
}
```

## Test setup

- Export: noDirectStacks
- File: fixture.js

## Bad

```js
export const Example = () => <YStack gap="$3" />;
```

## Good

```js
export const Example = () => <Col gap="m" />;
```
