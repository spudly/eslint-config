/**
 * @spudly/eslint-config — shared ESLint 10 flat config.
 * The export list is deliberately small: `base` already folds in
 * core rules, import-x, unicorn, CommonJS overrides, eslint-comments
 * and coverage-ignore; the rest are opt-in or directory-scoped groups
 * (scoped groups carry rules only — repos attach their own `files:`).
 * Each export is also a subpath import. Composition order, a worked
 * example, and why `reactPending` stays subpath-only:
 * docs/config-rationale.md, "Export surface (index)".
 */
export {default as base} from './base.js';
export {default as coverageIgnore} from './coverage-ignore.js';
export {default as jest} from './jest.js';
export {default as node} from './node.js';
export {default as noClassnameOutsideComponents} from './no-classname-outside-components.js';
export {default as noDirectStacks} from './no-direct-stacks.js';
export {default as noMarginSpacing} from './no-margin-spacing.js';
export {default as noPageStyling} from './no-page-styling.js';
export {default as react} from './react.js';
export {default as reactNative} from './react-native.js';
export {default as tailwind} from './tailwind.js';
export {default as typescript, typescriptPendingIgnores} from './typescript.js';
