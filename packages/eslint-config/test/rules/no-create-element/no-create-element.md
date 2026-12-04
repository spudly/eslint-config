# Rule: no-create-element/no-create-element

## Rule Description

Component code must be written in JSX: building React elements with `React.createElement` / `createElement` calls is forbidden. Only callees provably bound to React's `createElement` are flagged (a `react` import/require binding, an imported or aliased `createElement`, or the unbound global `React`); other libraries' `createElement` factories and other objects' `createElement` methods are not flagged. Legitimate non-component uses are exempted through the rule's `allowFiles` / `allowFunctions` options, never hard-coded paths.

## Configuration

```js
{
  // ...
  'no-create-element/no-create-element': 'warn',
  // ...
}
```

## Test setup

- Export: react
- File: fixture.tsx

## Bad

```js
import React from 'react';
export const el = React.createElement('div', null);
```

## Good

```js
import React from 'react';
export const Badge = () => <span>New</span>;
```
