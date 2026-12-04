import type {Linter} from 'eslint';

import componentDeclarationPlugin from './component-declaration-plugin.js';

/**
 * Component declaration form (issue #76; Stephen's directive,
 * 2026-12-04, reviewing design-system PR #1006): the
 * `component-declaration/component-declaration` rule requires
 * React function components to be declared exactly as
 * `export const Name: FC<NameProps> = ({...}) => {...}` — a
 * `const` declaration, an arrow function, and an `FC<Props>`
 * annotation. No `function` declarations for components, no
 * untyped arrow components. See `component-declaration-plugin.ts`
 * for the exact detection heuristic (a PascalCase function whose
 * own body returns JSX, or a declarator annotated `FC<...>`) and
 * its documented scope decisions:
 *
 * - Non-exported helper components are checked by default (a
 *   private helper is still a component); a consumer that wants
 *   only its exported surface checked overrides the rule entry
 *   in its own config with the `onlyExported` option:
 *
 * ```ts
 * rules: {
 *   'component-declaration/component-declaration': [
 *     'warn',
 *     {onlyExported: true},
 *   ],
 * }
 * ```
 *
 * - Generic components are exempt entirely: a component with
 *   its own type parameters cannot be annotated `FC<Props>`
 *   without losing them, so generics are out of scope whatever
 *   declaration form they use. Call-wrapped components
 *   (`memo(...)`, `forwardRef(...)`, HOC applications) and
 *   anonymous components are likewise exempt.
 *
 * Folded into the `react` export (following the jsx-no-literals
 * and no-create-element precedents) — not a standalone export,
 * per the small export surface Stephen directed on 2026-10-24.
 *
 * Severity: 'warn' (issue #27 severity policy: a newly enabled
 * rule starts at 'warn' and promotes to 'error' after one month —
 * promote on/after 2027-01-04 by the monthly promotion task).
 */
export const componentDeclaration: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {'component-declaration': componentDeclarationPlugin},
    rules: {'component-declaration/component-declaration': 'warn'},
  },
];

export default componentDeclaration;
