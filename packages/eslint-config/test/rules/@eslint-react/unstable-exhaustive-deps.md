# Rule: @eslint-react/unstable-exhaustive-deps

## Rule Description

Reports hook calls whose dependency array omits a value the callback uses (or lists one it does not), so effects and memos never run against stale closures. Upstream marks this @eslint-react variant unstable; it ships at 'warn' as a trial alongside eslint-plugin-react-hooks.

## Configuration

```js
{
  // ...
  '@eslint-react/unstable-exhaustive-deps': 'warn',
  // ...
}
```

## Test setup

- Export: reactPending
- File: fixture.tsx

## Bad

```js
import {useEffect} from 'react';

export function C({items}) {
  useEffect(() => {
    console.log(items.length);
  }, []);
  return null;
}
```

## Good

```js
import {useEffect} from 'react';

export function C({items}) {
  useEffect(() => {
    console.log(items.length);
  }, [items]);
  return null;
}
```
