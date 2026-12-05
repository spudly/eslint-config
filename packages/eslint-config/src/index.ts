/**
 * @spudly/eslint-config — shared ESLint 10 flat config for Spudly repos.
 *
 * The export list is deliberately small (Stephen, 2026-10-24): `base`
 * already contains the core rules, import-x, unicorn, the CommonJS
 * overrides, the eslint-comments discipline, and the coverage-ignore
 * rule. The remaining exports are the groups a repo opts into — or
 * that need directory scoping, which this package does NOT bake in:
 * scoped groups carry rules only, and each repo attaches its own
 * `files:` globs.
 *
 * Compose what you need, in this order:
 *
 * ```ts
 * import {
 *   base,
 *   coverageIgnore,
 *   jest,
 *   node,
 *   noDirectStacks,
 *   noMarginSpacing,
 *   noClassnameOutsideComponents,
 *   noPageStyling,
 *   react,
 *   reactNative,
 *   tailwind,
 *   typescript,
 * } from '@spudly/eslint-config';
 *
 * export default [
 *   ...typescript, // side-by-side TS6/TS7 shape (issue #67)
 *   ...base,
 *   ...react,
 *   ...reactNative,
 *   // `node` carries no paths: attach your own server directories.
 *   ...node.map(block => ({
 *     ...block,
 *     files: ['packages/server/**', 'packages/mcp-server/**'],
 *   })),
 *   // `noMarginSpacing` is the same shape: attach the component
 *   // directories whose files must not carry margin spacing.
 *   ...noMarginSpacing.map(block => ({
 *     ...block,
 *     files: ['src/widgets/**', 'src/views/**', 'src/pages/**'],
 *   })),
 *   // `noClassnameOutsideComponents` is the same shape: attach
 *   // the non-component directories whose files must not set
 *   // `className` directly.
 *   ...noClassnameOutsideComponents.map(block => ({
 *     ...block,
 *     files: ['src/pages/**', 'src/screens/**'],
 *   })),
 *   // `noPageStyling` carries no paths either: attach the
 *   // directories whose files must not style directly.
 *   ...noPageStyling.map(block => ({
 *     ...block,
 *     files: ['src/pages/**', 'src/views/**'],
 *   })),
 *   // `noDirectStacks` is the same shape: attach the component
 *   // directories whose files must not render raw stacks.
 *   ...noDirectStacks.map(block => ({
 *     ...block,
 *     files: ['src/widgets/**', 'src/views/**'],
 *   })),
 *   ...jest,
 *   ...tailwind,
 * ];
 * ```
 *
 * Each export is also available as a subpath import, e.g.
 * `import base from '@spudly/eslint-config/base'`.
 *
 * One more export exists ONLY as a subpath and is deliberately NOT
 * re-exported here: `reactPending`
 * (`import reactPending from '@spudly/eslint-config/react-pending'`)
 * — the @eslint-react rule blocks, held pending TypeScript 7 support
 * in @eslint-react's plugin chain (issue #8). Re-exporting it from
 * the root would crash every root import under TS7, so nothing
 * composes it yet; when upstream is TS7-compatible it folds back
 * into `react` and the subpath disappears.
 */
export {default as base} from './base.js';
export {default as coverageIgnore} from './coverage-ignore.js';
export {default as jest} from './jest.js';
export {default as node} from './node.js';
export {default as noDirectStacks} from './no-direct-stacks.js';
export {default as noMarginSpacing} from './no-margin-spacing.js';
export {default as noClassnameOutsideComponents} from './no-classname-outside-components.js';
export {default as noPageStyling} from './no-page-styling.js';
export {default as react} from './react.js';
export {default as reactNative} from './react-native.js';
export {default as tailwind} from './tailwind.js';
export {default as typescript, typescriptPendingIgnores} from './typescript.js';
