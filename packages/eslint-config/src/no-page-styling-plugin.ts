import type {ESLint} from 'eslint';

import type {AstNode} from './ast-node.js';
import {cookedValue, nodeChild, nodeChildren, stringProp} from './ast-node.js';

/**
 * Scoped files must not style directly: no Tamagui imports, no
 * `className`, and no inline `style` prop, because styling
 * belongs inside reusable components behind semantic props.
 * Tamagui style props are not enumerated: Tamagui elements are
 * already import-banned in scoped files. Messages are worded
 * repo-neutrally. Long form: docs/plugin-rationale.md.
 */

function importSourceValue(source: AstNode): string | undefined {
  if (source.type === 'Literal') return stringProp(source, 'value');
  if (source.type === 'TemplateLiteral') {
    const expressions = nodeChildren(source, 'expressions');
    if (expressions.length > 0) return undefined;
    const firstQuasi = nodeChildren(source, 'quasis')[0];
    return firstQuasi ? cookedValue(firstQuasi) : undefined;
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
  report(descriptor: {
    node: AstNode;
    messageId: string;
    data?: {source: string};
  }): void;
};

function checkAttribute(context: ReportContext, attribute: AstNode): void {
  if (attribute.type !== 'JSXAttribute') return;
  const nameNode = nodeChild(attribute, 'name');
  const name = nameNode ? stringProp(nameNode, 'name') : undefined;
  if (name === 'className') {
    context.report({node: attribute, messageId: 'className'});
  } else if (name === 'style') {
    context.report({node: attribute, messageId: 'styleProp'});
  }
}

function reportIfTamagui(
  context: ReportContext,
  node: AstNode,
  source: string | undefined,
): void {
  if (!isTamaguiSource(source)) return;
  context.report({node, messageId: 'tamaguiImport', data: {source}});
}

function createVisitors(context: ReportContext) {
  return {
    ImportDeclaration(node: AstNode) {
      const source = nodeChild(node, 'source');
      reportIfTamagui(
        context,
        node,
        source ? stringProp(source, 'value') : undefined,
      );
    },
    ImportExpression(node: AstNode) {
      const sourceNode = nodeChild(node, 'source');
      reportIfTamagui(
        context,
        node,
        sourceNode ? importSourceValue(sourceNode) : undefined,
      );
    },
    JSXOpeningElement(node: AstNode) {
      for (const attribute of nodeChildren(node, 'attributes')) {
        checkAttribute(context, attribute);
      }
    },
  };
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
        return createVisitors(context);
      },
    },
  },
};

export default noPageStylingPlugin;
