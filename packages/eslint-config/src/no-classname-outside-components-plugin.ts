import type {AST, ESLint} from 'eslint';

/**
 * The `no-classname-outside-components` plugin — a TypeScript port
 * of Eciperay's local rule (`eslint-rules/no-classname-outside-
 * components.ts` in spudly/eciperay, section 10a of its
 * eslint.config.ts), promoted into this shared package by issue
 * #93 so Eciperay (and any other consumer) sources it from here
 * instead of a repo-local copy.
 *
 * Semantics are Eciperay's, unchanged: a `className` JSX attribute
 * in a scoped file is reported — styling belongs inside reusable
 * components, and code outside them composes those components
 * instead of applying classes directly.
 */

/**
 * The one deliberate adaptation in the port: the Eciperay rule
 * gated itself on the filename (only `packages/app` /
 * `packages/web` source, never `src/components/`, never
 * `*.test.tsx`). That gating bakes Eciperay's directory layout
 * into the rule, which this package must not do (Stephen,
 * 2026-10-24), so it moves to the consumer's config: Eciperay
 * keeps its section 10a block shape — its app/web TSX `files:`
 * globs, its components and test-file `ignores:` — and overrides
 * the severity to `error` there, exactly as before. Scoped this
 * way, the rule's observable behavior in Eciperay is identical.
 *
 * The message is worded repo-neutrally for the same reason: it
 * says "reusable components" instead of naming Eciperay's
 * `src/components/` directory. The messageId and the detection
 * (any JSX attribute named `className`, reported at the
 * attribute's location) are carried over exactly.
 */
const noClassnameOutsideComponentsPlugin: ESLint.Plugin = {
  rules: {
    'no-classname-outside-components': {
      meta: {
        type: 'problem',
        docs: {
          description:
            'Disallow className outside reusable components — extract styling to a reusable component',
        },
        messages: {
          forbidden:
            'className must only be used inside reusable components. Extract a reusable component instead.',
        },
        schema: [],
      },
      create(context) {
        return {
          JSXAttribute(node: {
            name: {type: string; name?: string};
            loc?: AST.SourceLocation | null;
          }) {
            if (
              node.name.type === 'JSXIdentifier' &&
              node.name.name === 'className' &&
              node.loc
            ) {
              context.report({loc: node.loc, messageId: 'forbidden'});
            }
          },
        };
      },
    },
  },
};

export default noClassnameOutsideComponentsPlugin;
