import type {ESLint} from 'eslint';

import type {AstNode} from './ast-node.js';
import {isAstNode, nodeChild} from './ast-node.js';

/**
 * The `max-ternary-depth` plugin — a hand-written rule for this
 * package (issue #100). Ternaries may nest no more than `max`
 * levels deep (default 2); deeper nesting must be rewritten as a
 * function with early returns or a switch block. Depth counts
 * ConditionalExpressions nested inside another's consequent or
 * alternate, so an else-if chain counts: `a ? x : b ? y : c ? z
 * : w` is depth 3. A ternary in a test position does not count,
 * and one inside a nested function starts a fresh count.
 */
const FUNCTION_TYPES = new Set([
  'ArrowFunctionExpression',
  'FunctionDeclaration',
  'FunctionExpression',
]);

type VisitorKeys = Record<string, string[]>;

type ReportDescriptor = {
  data: {depth: string; max: string};
  messageId: string;
  node: AstNode;
};

type RuleContext = {report: (descriptor: ReportDescriptor) => void};

type WalkDeps = {
  context: RuleContext;
  max: number;
  visitorKeys: VisitorKeys;
};

function walkChildren(
  node: AstNode,
  enclosingDepth: number,
  deps: WalkDeps,
): void {
  for (const key of deps.visitorKeys[node.type] ?? []) {
    const child: unknown = node[key];
    if (Array.isArray(child)) {
      for (const entry of child) {
        if (isAstNode(entry)) walk(entry, enclosingDepth, deps);
      }
    } else if (isAstNode(child)) {
      walk(child, enclosingDepth, deps);
    }
  }
}

function walk(node: AstNode, enclosingDepth: number, deps: WalkDeps): void {
  if (node.type === 'ConditionalExpression') {
    const depth = enclosingDepth + 1;
    if (depth > deps.max) {
      deps.context.report({
        node,
        messageId: 'tooDeep',
        data: {depth: String(depth), max: String(deps.max)},
      });
    }
    const test = nodeChild(node, 'test');
    if (test) walk(test, enclosingDepth, deps);
    const consequent = nodeChild(node, 'consequent');
    if (consequent) walk(consequent, depth, deps);
    const alternate = nodeChild(node, 'alternate');
    if (alternate) walk(alternate, depth, deps);
    return;
  }
  walkChildren(node, FUNCTION_TYPES.has(node.type) ? 0 : enclosingDepth, deps);
}

const maxTernaryDepthPlugin: ESLint.Plugin = {
  rules: {
    'max-ternary-depth': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            'Disallow ternaries nested deeper than the configured maximum depth',
        },
        messages: {
          tooDeep:
            'Ternary nested {{depth}} levels deep, which exceeds the maximum of {{max}}. Rewrite it as a function with early returns or a switch block.',
        },
        schema: [
          {
            type: 'object',
            properties: {max: {type: 'integer', minimum: 1}},
            additionalProperties: false,
          },
        ],
      },
      create(context) {
        const option = (context.options[0] ?? {}) as {max?: number};
        const deps: WalkDeps = {
          context,
          max: option.max ?? 2,
          visitorKeys: context.sourceCode.visitorKeys ?? {},
        };
        return {
          Program(node: AstNode) {
            walk(node, 0, deps);
          },
        };
      },
    },
  },
};

export default maxTernaryDepthPlugin;
