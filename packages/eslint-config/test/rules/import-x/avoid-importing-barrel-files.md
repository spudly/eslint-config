# Rule: import-x/avoid-importing-barrel-files

## Rule Description

Forbids importing a barrel file whose module graph exceeds a size cap (default 20 modules): one import silently pulls in everything the barrel re-exports, defeating tree-shaking and slowing startup. The Bad snippet imports this package's own built entry point — a real barrel on disk — because the rule measures a resolved module graph and cannot fire on an unresolvable snippet.

## Configuration

```js
{
  // ...
  'import-x/avoid-importing-barrel-files': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts
- Real file: yes

## Bad

```ts
import {base} from '../dist/index.js';

export const probe = base;
```

## Good

```ts
import nodePreset from '../dist/node.js';

export const probe = nodePreset;
```
