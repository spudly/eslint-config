# Rule: no-margin-spacing/no-margin-spacing

## Rule Description

Inter-item spacing belongs to the parent, never to margins on individual elements: no Tamagui margin props and no margin keys in style objects in scoped files. The consuming repo scopes the rule to its widget/view/page files and turns it off for story files through its own off blocks, since the export carries no `files:` globs of its own.

## Configuration

```js
{
  // ...
  'no-margin-spacing/no-margin-spacing': 'warn',
  // ...
}
```

## Test setup

- Export: noMarginSpacing
- File: fixture.js

## Bad

```js
export const Example = () => <YStack marginTop="$4" />;
```

## Good

```js
export const Example = () => <YStack gap="$4" />;
```
