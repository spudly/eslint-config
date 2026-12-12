# Rule: spudly/require-colocated-files

## Rule Description

Requires every non-test source module to have a colocated unit test (`<name>.test.<ext>`, `<name>.test.e2e.<ext>`, or `<name>.spec.<ext>` beside the module) and every component module to additionally have a colocated Storybook story (`<name>.stories.<ext>` beside the module), reporting on the module when a sibling is missing. Test files, story files, and other non-source fixtures are exempt, as are pure type-only modules, pure re-export modules, declaration files, and files under a dedicated `test/` directory; a platform-specific module (`<name>.native.<ext>`, `<name>.ios.<ext>`, `<name>.android.<ext>`, `<name>.web.<ext>`) shares the base module's siblings. Options are the `tests` and `stories` toggles and an `ignore` array of path globs for a host's current gap list.

## Configuration

```js
{
  // ...
  'spudly/require-colocated-files': 'warn',
  // ...
}
```

## Test setup

- Export: base
- File: fixture.ts

## Not snippet-testable

The rule reads the linted file's real directory from disk: whether a test or story sibling is missing depends on which sibling files exist on disk, not on the linted file's contents. Both snippets of a fixture are linted as in-memory text under the one filename in its Test setup, so no snippet can supply the sibling files the Bad case needs to be missing (or the Good case needs to be present). Real behavior is covered by the on-disk integration tests in `test/requireColocatedFiles.test.ts`, which build temporary fixture trees and run the real ESLint class over them: a module with both siblings passes, a module missing a test reports, a component missing a story reports, type-only and re-export modules pass, and an `ignore`-listed module passes.
