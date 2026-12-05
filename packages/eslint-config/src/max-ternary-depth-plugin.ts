import type {ESLint} from 'eslint';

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
type AstNode = {
  type: string;
  [key: string]: unknown;
};

const FUNCTION_TYPES = new Set([
  'ArrowFunctionExpression',
  'FunctionDeclaration',
  'FunctionExpression',
]);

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
        const max = option.max ?? 2;
        const sourceCode = context.sourceCode;
        const visitorKeys = sourceCode.visitorKeys;

        const walkChildren = (node: AstNode, enclosingDepth: number) => {
          for (const key of visitorKeys[node.type] ?? []) {
            const child = node[key];
            if (Array.isArray(child)) {
              for (const entry of child) {
                if (entry && typeof entry === 'object' && 'type' in entry) {
                  walk(entry as AstNode, enclosingDepth);
                }
              }
            } else if (
              child &&
              typeof child === 'object' &&
              'type' in child
            ) {
              walk(child as AstNode, enclosingDepth);
            }
          }
        };

        const walk = (node: AstNode, enclosingDepth: number): void => {
          if (node.type === 'ConditionalExpression') {
            const depth = enclosingDepth + 1;
            if (depth > max) {
              context.report({
                node: node as never,
                messageId: 'tooDeep',
                data: {depth: String(depth), max: String(max)},
              });
            }
            walk(node.test as AstNode, enclosingDepth);
            walk(node.consequent as AstNode, depth);
            walk(node.alternate as AstNode, depth);
            return;
          }
          if (FUNCTION_TYPES.has(node.type)) {
            walkChildren(node, 0);
            return;
          }
          walkChildren(node, enclosingDepth);
        };

        return {
          Program(node) {
            walk(node as unknown as AstNode, 0);
          },
        };
      },
    },
  },
};

export default maxTernaryDepthPlugin;
