import type {Linter} from 'eslint';

import oneComponentPerModulePlugin from './one-component-per-module-plugin.js';

/**
 * One component per module (issue #77; Stephen's directive,
 * 2026-12-04, reviewing design-system PR #1006): the
 * `one-component-per-module/one-component-per-module` rule
 * requires a module to export at most one React component, and
 * the module (file) to be named after the component it exports
 * — `GuestLead` lives in `GuestLead.tsx`. See
 * `one-component-per-module-plugin.ts` for the exact detection
 * heuristic (shared with `component-declaration`: a PascalCase
 * function whose own body returns JSX, or a declarator annotated
 * `FC<...>`, plus class components and call-wrapped components)
 * and its documented scope decisions:
 *
 * - Only EXPORTED components count; non-exported helper
 *   components in the same module are fine.
 * - Re-exports define nothing, so barrel modules that only
 *   re-export pass; barrel/index modules (`index.*`), test
 *   files (`*.test.*`, `*.spec.*`, `__tests__/`), and story
 *   files (`*.stories.*`) are exempt by default — each
 *   exemption is an option (`exemptIndexFiles`,
 *   `exemptTestFiles`, `exemptStoryFiles`) a consumer can turn
 *   off in its own config, e.g.:
 *
 * ```ts
 * rules: {
 *   'one-component-per-module/one-component-per-module': [
 *     'warn',
 *     {exemptStoryFiles: false},
 *   ],
 * }
 * ```
 *
 * - The file-name check can be turned off on its own with
 *   `checkFileName: false`.
 *
 * Folded into the `react` export (following the jsx-no-literals
 * and component-declaration precedents) — not
 * a standalone export, per the small export surface Stephen
 * directed on 2026-10-24.
 *
 * Severity: 'warn' (issue #27 severity policy: a newly enabled
 * rule starts at 'warn' and promotes to 'error' after one month —
 * promote on/after 2027-01-04 by the monthly promotion task).
 */
export const oneComponentPerModule: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {'one-component-per-module': oneComponentPerModulePlugin},
    rules: {'one-component-per-module/one-component-per-module': 'warn'},
  },
];

export default oneComponentPerModule;
