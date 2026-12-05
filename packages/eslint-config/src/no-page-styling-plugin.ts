import type {ESLint} from 'eslint';

/**
 * Scoped files must not style directly: no Tamagui imports, no
 * `className`, and no inline `style` prop, because styling
 * belongs inside reusable components behind semantic props.
 * Tamagui style props are not enumerated: Tamagui elements are
 * already import-banned in scoped files. Messages are worded
 * repo-neutrally. Long form: docs/plugin-rationale.md.
 */

// AST nodes are handled structurally in the ported code, so this
// alias is intentionally `any` (same as the jsx-no-literals port).
type AstNode = any;

/**
 * The statically known value of a dynamic import's source, or
 * undefined when it is not static: string literals and
 * substitution-free template literals are known; anything else
 * (identifiers, interpolated templates, calls) is a runtime value
 * the rule cannot classify.
 */
function importSourceValue(source: AstNode): string | undefined {
  if (source.type === 'Literal') return source.value as string;
  if (source.type === 'TemplateLiteral' && source.expressions.length === 0) {
    return source.quasis[0]?.value.cooked as string | undefined;
  }
  return undefined;
}

function isTamaguiSource(source: unknown): source is string {
  return (
    typeof source === 'string' &&
    (source === 'tamagui' ||
      source.startsWith('tamagui/') ||
      source.startsWith('@tamagui/'))
  );
}

/**
 * The slice of the rule context `checkAttribute` needs. The plugin
 * context's generic SourceCode type is not assignable to the plain
 * `Rule.RuleContext`, so the helper takes this structural minimum.
 */
type ReportContext = {
  report(descriptor: {node: AstNode; messageId: string}): void;
};

function checkAttribute(context: ReportContext, attribute: AstNode): void {
  if (attribute.type !== 'JSXAttribute') return;
  const {name} = attribute.name;
  if (name === 'className') {
    context.report({node: attribute, messageId: 'className'});
  } else if (name === 'style') {
    context.report({node: attribute, messageId: 'styleProp'});
  }
}

const noPageStylingPlugin: ESLint.Plugin = {
  rules: {
    'no-page-styling': {
      meta: {
        type: 'problem',
        docs: {
          description:
            'Scoped files must not apply styling directly: no direct Tamagui imports, no className, no inline style prop; styling belongs in reusable components behind semantic props.',
        },
        messages: {
          tamaguiImport:
            "Scoped files must not import from '{{source}}' directly. Tamagui belongs inside reusable components; scoped files compose those components with semantic props instead.",
          className:
            'Scoped files must not set className. Move the styling into a reusable component and pass semantic props instead.',
          styleProp:
            'Scoped files must not set the inline style prop. Move the styling into a reusable component and pass semantic props instead.',
        },
        schema: [],
      },
      create(context) {
        return {
          ImportDeclaration(node: AstNode) {
            if (isTamaguiSource(node.source.value)) {
              context.report({
                node,
                messageId: 'tamaguiImport',
                data: {source: node.source.value as string},
              });
            }
          },
          ImportExpression(node: AstNode) {
            const source = importSourceValue(node.source);
            if (isTamaguiSource(source)) {
              context.report({
                node,
                messageId: 'tamaguiImport',
                data: {source},
              });
            }
          },
          JSXOpeningElement(node: AstNode) {
            for (const attribute of node.attributes) {
              checkAttribute(context, attribute);
            }
          },
        };
      },
    },
  },
};

export default noPageStylingPlugin;
