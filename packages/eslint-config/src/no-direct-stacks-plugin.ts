import type {ESLint} from 'eslint';

import type {AstNode} from './ast-node.js';
import {nameProp, nodeChild, nodeChildren} from './ast-node.js';

/**
 * The `no-direct-stacks` plugin — a TypeScript port of the
 * design-system's local `design-system/no-direct-stacks` rule
 * (`eslintRules/noDirectStacks.mjs` in spudly/design-system),
 * promoted into this shared package by issue #89 so the design
 * system, Eciperay, and Memorize can all consume it instead of the
 * rule living DS-locally. Provenance: design-system #746, whose
 * consolidation rebuilt every layout surface on three primitives —
 * Row, Col, and Spacer — whose prop subsets carry the DS spacing
 * scale and alignment vocabulary.
 *
 * Semantics are the DS rule's, unchanged: in the files the
 * consumer's config scopes it to, the rule reports:
 *
 * - A JSX element named XStack or YStack, including the member
 *   form (`<Tamagui.XStack>`).
 * - A styled() call deriving from one: `styled(XStack, {...})`,
 *   `styled(YStack, {...})`.
 *
 * Deliberately NOT reported (the DS rule's documented sight
 * limits): type-only derivations such as
 * `GetProps<typeof YStack>` (the rule inspects JSX and styled()
 * calls, not imports or type positions); aliasing
 * (`const R = XStack; <R />` — the rule is name-based and cannot
 * follow a binding to its initializer); and styled() derivations
 * from non-stack primitives (styled Anchor, Input, View, ...),
 * which are not stacks and stay legal.
 *
 * The allowlist is config-level, in the consuming repo's config —
 * the rule itself takes no options. The design system's recorded
 * allowlist (design-system #746): the Row/Col primitives' own
 * implementations (they render the raw stacks after resolving the
 * subset props) and SearchField's retained StyledContainer
 * (Option B, Stephen 2026-11-24 — its focus-within ring needs
 * pseudo-style props this Tamagui version accepts only in
 * styled() configs).
 *
 * The one deliberate adaptation in the port: the report messages
 * are worded repo-neutrally instead of naming the design system's
 * `src/widgets/layout` directory — this package bakes in no repo's
 * layout (Stephen, 2026-10-24). The messageIds and the name-based
 * detection are carried over exactly.
 */

// AST nodes are handled structurally through the typed helpers
// in ast-node.ts: a node is a `type` string plus unknown fields,
// and those helpers are the narrowing point for every field read.
type RuleContext = {
  report: (descriptor: {
    node: AstNode;
    messageId: string;
    data: {name: string};
  }) => void;
};

export const stackNames: ReadonlySet<string> = new Set(['XStack', 'YStack']);

function jsxElementName(node: AstNode): string | undefined {
  const name = nodeChild(node, 'name');
  if (!name) return undefined;
  if (name.type === 'JSXIdentifier') return nameProp(name);
  if (name.type === 'JSXMemberExpression') {
    const property = nodeChild(name, 'property');
    return property ? nameProp(property) : undefined;
  }
  return undefined;
}

function checkJsxOpening(context: RuleContext, node: AstNode): void {
  const name = jsxElementName(node);
  if (name !== undefined && stackNames.has(name)) {
    context.report({node, messageId: 'stackElement', data: {name}});
  }
}

function checkCall(context: RuleContext, node: AstNode): void {
  const callee = nodeChild(node, 'callee');
  if (callee?.type !== 'Identifier' || nameProp(callee) !== 'styled') {
    return;
  }
  const base = nodeChildren(node, 'arguments')[0];
  const baseName = base ? nameProp(base) : undefined;
  if (
    base?.type === 'Identifier' &&
    baseName !== undefined &&
    stackNames.has(baseName)
  ) {
    context.report({node, messageId: 'stackStyled', data: {name: baseName}});
  }
}

const noDirectStacksPlugin: ESLint.Plugin = {
  rules: {
    'no-direct-stacks': {
      meta: {
        type: 'problem',
        docs: {
          description:
            'Layout composes through Row/Col/Spacer: no direct XStack/YStack elements and no styled() derivations from them.',
        },
        messages: {
          stackElement:
            '<{{name}}> renders a raw Tamagui stack. Compose through the Row/Col layout primitives instead — their subsets carry the spacing scale and alignment vocabulary.',
          stackStyled:
            'styled({{name}}, ...) derives a raw Tamagui stack. Rebuild the root as a function component rendering Row/Col instead; a minimal styled non-stack primitive inside it stays legal where pseudo-styles genuinely need one.',
        },
        schema: [],
      },
      create(context) {
        return {
          JSXOpeningElement(node: AstNode) {
            checkJsxOpening(context, node);
          },
          CallExpression(node: AstNode) {
            checkCall(context, node);
          },
        };
      },
    },
  },
};

export default noDirectStacksPlugin;
