import type {Linter} from 'eslint';

import componentDeclarationPlugin from './component-declaration-plugin.js';

/**
 * Component declaration form: components must be
 * `export const Name: FC<NameProps> = ({...}) => {...}` — a const
 * arrow with an `FC<Props>` annotation, never a `function`
 * declaration or an untyped arrow. Generic, call-wrapped, and
 * anonymous components are exempt. Folded into `react` at
 * 'warn'. Long form: docs/plugin-rationale.md.
 */
export const componentDeclaration: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {'component-declaration': componentDeclarationPlugin},
    rules: {'component-declaration/component-declaration': 'warn'},
  },
];
