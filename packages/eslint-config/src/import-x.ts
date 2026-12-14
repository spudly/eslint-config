import importXPlugin from 'eslint-plugin-import-x';
import type {Linter} from 'eslint';

/**
 * import-x rules for all packages. Every rule is explicitly
 * configured with its rationale inline.
 *
 * Repo-layout relaxations are NOT ported: this package carries no
 * repo-layout `files:` globs, so they belong in each consumer's own
 * config. See docs/config-rationale.md, "import-x and coverage-ignore".
 */
const importX: Linter.Config[] = [
  {
    files: ['**/*.{ts,tsx,js,jsx,cjs,mjs}'],
    plugins: {'import-x': importXPlugin},
    settings: {
      // react-native/index.js ships Flow-typed source that the TypeScript parser
      // cannot handle. Tell import-x to skip it rather than attempting to parse it.
      'import-x/ignore': [String.raw`node_modules/react-native/.*\.js$`],
    },
    rules: {
      'import-x/avoid-barrel-files': 'off', // unicorn/no-barrel-files already covers barrel authoring (at 'warn' per Stephen's 2026-12-11 directive); a second barrel rule would double-report the same files — Stephen's decision in the 2026-12-14 weekly check-rules review: stick with the unicorn rule
      // warn since 2026-12-14; promotes to 'error' on/after 2027-01-14
      // (issue #27 severity policy, monthly promotion run)
      'import-x/avoid-importing-barrel-files': 'warn', // importing a barrel file drags in its whole module graph (default cap 20 modules); direct subpath imports keep bundles and startup honest — Stephen's decision in the 2026-12-14 weekly check-rules review
      'import-x/avoid-namespace-import': 'off', // namespace imports are acceptable for type-only use; same decision as import-x/no-namespace below
      // warn since 2026-12-14; promotes to 'error' on/after 2027-01-14
      // (issue #27 severity policy, monthly promotion run)
      'import-x/avoid-re-export-all': 'warn', // `export *` hides a module's API surface and defeats the explicit, tree-shakeable named-export style
      'import-x/consistent-type-specifier-style': 'off', // verbatimModuleSyntax in tsconfig handles type imports
      'import-x/default': 'off', // TypeScript checks default export compatibility
      'import-x/dynamic-import-chunkname': 'off', // not using webpack; Metro handles chunks
      'import-x/export': 'off', // TypeScript catches duplicate exports at compile time
      'import-x/exports-last': 'off', // stylistic preference; not enforced
      'import-x/extensions': 'off', // TypeScript and Metro handle extension resolution
      'import-x/first': 'error',
      'import-x/group-exports': 'off', // stylistic preference; not enforced
      'import-x/max-dependencies': 'off', // too strict; large modules are split by max-lines instead
      'import-x/named': 'off', // TypeScript checks named export compatibility
      'import-x/namespace': 'off', // TypeScript checks namespace import compatibility
      'import-x/newline-after-import': 'error',
      'import-x/no-absolute-path': 'error',
      'import-x/no-amd': 'error',
      'import-x/no-anonymous-default-export': 'off', // React components use named exports; not an issue
      'import-x/no-commonjs': 'error',
      'import-x/no-cycle': 'error',
      'import-x/no-default-export': 'off', // React components and some server modules require default exports
      'import-x/no-deprecated': 'off', // @typescript-eslint/no-deprecated covers this via type information
      'import-x/no-duplicates': 'error',
      'import-x/no-dynamic-require': 'off', // covered by no-commonjs and unicorn/prefer-module
      'import-x/no-empty-named-blocks': 'error',
      'import-x/no-extraneous-dependencies': 'off', // npm workspace symlinks cause false positives
      'import-x/no-import-module-exports': 'error',
      'import-x/no-internal-modules': 'off', // no specific module boundary restrictions in this project
      'import-x/no-mutable-exports': 'off', // mutable exports are rare; no-unsafe-assignment covers accidental mutation
      'import-x/no-named-as-default': 'off', // TypeScript catches incorrect default import usage
      'import-x/no-named-as-default-member': 'off', // TypeScript catches incorrect member access
      'import-x/no-named-default': 'error',
      'import-x/no-named-export': 'off', // we primarily use named exports; this rule would always fire
      'import-x/no-namespace': 'off', // namespace imports are acceptable for type-only use
      'import-x/no-nodejs-modules': 'off', // server legitimately uses Node.js built-in modules
      'import-x/no-relative-packages': 'off', // workspace packages use @eciperay/* scoped imports; not relative
      'import-x/no-relative-parent-imports': 'off', // parent imports are acceptable in this project structure
      'import-x/no-rename-default': 'off', // renaming default imports is acceptable
      'import-x/no-restricted-paths': 'off', // no cross-package path restrictions needed
      'import-x/no-self-import': 'error',
      // warn since 2026-12-14; promotes to 'error' on/after 2027-01-14
      // (issue #27 severity policy, monthly promotion run)
      'import-x/no-self-package-import': 'warn', // a package importing itself through its own exports map bypasses subpath discipline; mirrors no-self-import for relative self-imports
      'import-x/no-unassigned-import': 'off', // side-effect imports (e.g. dotenv/config) are intentional
      'import-x/no-unresolved': 'off', // TypeScript and Metro handle module resolution
      'import-x/no-unused-modules': 'off', // too noisy with declaration files and re-export barrels
      'import-x/no-useless-path-segments': 'error',
      'import-x/no-webpack-loader-syntax': 'off', // not using webpack
      'import-x/order': [
        'error',
        {
          'groups': [
            'builtin',
            'external',
            'internal',
            'parent',
            'sibling',
            'index',
          ],
          'newlines-between': 'always',
        },
      ],
      'import-x/prefer-default-export': 'off', // we prefer named exports for explicit, tree-shakeable APIs
      'import-x/prefer-namespace-import': 'off', // named imports are preferred over namespace imports
      'import-x/unambiguous': 'off', // not all files need to be explicit ES modules (e.g. config files)
    },
  },
];

export default importX;
