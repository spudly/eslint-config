import type {AST, ESLint} from 'eslint';

/**
 * The `no-classname-outside-components` rule — a TypeScript
 * port of Eciperay's local rule, promoted into this package by
 * issue #93: a `className` JSX attribute in a scoped file is
 * reported, so styling stays inside reusable components. The
 * port's adaptation (filename gating moved to the consumer's
 * config) is documented in `docs/plugin-rationale.md`.
 */

const noClassnameOutsideComponentsRule: NonNullable<
  ESLint.Plugin['rules']
>[string] = {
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
};

export default noClassnameOutsideComponentsRule;
