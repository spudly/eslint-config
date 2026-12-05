import reactHooksPlugin from 'eslint-plugin-react-hooks';
import type {ESLint, Linter} from 'eslint';

import {componentDeclaration} from './component-declaration.js';
import {componentPropsTsdoc} from './component-props-tsdoc.js';
import {jsxNoLiterals} from './jsx-no-literals.js';
import {noCreateElement} from './no-create-element.js';
import {oneComponentPerModule} from './one-component-per-module.js';

// eslint-plugin-react-hooks' own plugin type conflicts with ESLint's
// Plugin type on its legacy `configs.flat` shape; the runtime object is
// a valid flat-config plugin, so it is cast here.
const reactHooks = reactHooksPlugin as unknown as ESLint.Plugin;

/**
 * React rules that load TODAY under TypeScript 7: react-hooks only,
 * plus the local-plugin rules with no dependency chain. The
 * @eslint-react set is held in src/react-pending.ts because its
 * plugin chain crashes on load under TypeScript 7 (issue #8); the
 * react-hooks Compiler duplicates of its diagnostics stay 'off' so
 * nothing double-reports. Long form: docs/react-native-rationale.md.
 */
const react: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {'react-hooks': reactHooks},
    rules: {
      // ── react-hooks — all 2 classic rules (from section 5) ────────────────
      'react-hooks/exhaustive-deps': 'error',
      'react-hooks/rules-of-hooks': 'error',
    },
  },
  // ─── 12 (react-hooks subset). Rules added by the Oct 2026 dependency updates ──
  // Disabled pending individual evaluation, which preserves prior lint
  // behavior exactly (none of them were applied before).
  {
    files: ['**/*.{ts,tsx,jsx}'],
    plugins: {'react-hooks': reactHooks},
    rules: {
      // react-hooks 7 (React Compiler rule set) additions
      'react-hooks/hooks': 'off',
      'react-hooks/capitalized-calls': 'off',
      'react-hooks/static-components': 'off',
      'react-hooks/use-memo': 'off',
      'react-hooks/void-use-memo': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
      'react-hooks/memo-dependencies': 'off',
      'react-hooks/incompatible-library': 'off',
      'react-hooks/immutability': 'off',
      'react-hooks/globals': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/memoized-effect-dependencies': 'off',
      'react-hooks/exhaustive-effect-dependencies': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/no-deriving-state-in-effects': 'off',
      'react-hooks/error-boundaries': 'off',
      'react-hooks/purity': 'off',
      'react-hooks/set-state-in-render': 'off',
      'react-hooks/invariant': 'off',
      'react-hooks/todo': 'off',
      'react-hooks/syntax': 'off',
      'react-hooks/unsupported-syntax': 'off',
      'react-hooks/config': 'off',
      'react-hooks/gating': 'off',
      'react-hooks/rule-suppression': 'off',
      'react-hooks/fbt': 'off',
    },
  },
  // ─── jsx-no-literals (issue #42) — ported local plugin, folded in ──
  // Bans hard-coded user-facing strings in JSX (children and the
  // restricted attributes) at 'warn' per the severity policy; see
  // src/jsx-no-literals.ts for the configuration rationale.
  ...jsxNoLiterals,
  // ─── no-create-element (issue #75) — local plugin, folded in ─────
  // Bans building React elements with React.createElement /
  // createElement calls (component code is written in JSX) at
  // 'warn' per the severity policy; see src/no-create-element.ts
  // for the configuration rationale and the options carve-outs.
  ...noCreateElement,
  // ─── component-declaration (issue #76) — local plugin, folded in ──
  // Requires function components to be const arrow functions typed
  // with FC<Props> at 'warn' per the severity policy; see
  // src/component-declaration.ts for the rationale and the scope
  // decisions (non-exported helpers, generics, call-wrapped).
  ...componentDeclaration,
  // ─── one-component-per-module (issue #77) — local plugin, folded in ──
  // A module exports at most one React component, named after the
  // module, at 'warn' per the severity policy; see
  // src/one-component-per-module.ts for the rationale and the scope
  // decisions (barrel/index, test, and story exemptions).
  ...oneComponentPerModule,
  // ─── component-props-tsdoc (issue #95) — local plugin, folded in ──
  // Every prop of an exported component's props type must carry a
  // TSDoc description, at 'warn' per the severity policy; see
  // src/component-props-tsdoc.ts for the rationale and the scope
  // decisions (same-file resolution, inherited props checked
  // where they are declared).
  ...componentPropsTsdoc,
];

export default react;
