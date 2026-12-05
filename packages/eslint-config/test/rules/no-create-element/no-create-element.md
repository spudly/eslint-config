# Rule: no-create-element/no-create-element

## Rule Description

Component code must be written in JSX: building React elements with `React.createElement` / `createElement` calls is forbidden, and components must never be invoked as plain functions either — a direct call of a component is flagged the same way, because components render via JSX (`<Component {...props} />`), never `Component(props)`. The direct-call half flags a `CallExpression` whose callee is an imported PascalCase component binding (from any module other than `react`) or a locally declared component (a function/arrow whose body returns JSX, an `FC`-typed declarator, or a `memo`/`forwardRef` wrap of a JSX-returning function). For the `createElement` half, only callees provably bound to React's `createElement` are flagged (a `react` import/require binding, an imported or aliased `createElement`, or the unbound global `React`); other libraries' `createElement` factories and other objects' `createElement` methods are not flagged. Legitimate non-component uses are exempted through the rule's `allowFiles` / `allowFunctions` options, never hard-coded paths.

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
import {GuestLead, RecipeRailSection, SignedInLead} from './sections';

export const el = React.createElement('div', null);

export const rail = RecipeRailSection(props);
export const lead =
  variant === 'guest' ? GuestLead(props) : SignedInLead(props);

const LocalBadge = () => <span>Local</span>;
export const localEl = LocalBadge(props);
```

## Good

```js
import React from 'react';
import {GuestLead, RecipeRailSection, SignedInLead} from './sections';

export const Badge = () => <span>New</span>;
export const badgeEl = <Badge />;
export const rail = <RecipeRailSection {...props} />;
export const lead =
  variant === 'guest' ? <GuestLead {...props} /> : <SignedInLead {...props} />;
```
