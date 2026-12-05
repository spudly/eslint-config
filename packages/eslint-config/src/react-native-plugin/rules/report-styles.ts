import {inspect} from 'node:util';

import type {Rule} from 'eslint';

// AST nodes are handled structurally in the vendored code, so this
// alias is intentionally `any` (same as the untyped upstream source).
type AstNode = any;

type StyleList = {expression: unknown; node: AstNode}[] | undefined;

/** Report each collected style expression with the rule's template. */
export function reportStyles(
  context: Rule.RuleContext,
  styles: StyleList,
  template: string,
): void {
  if (!styles) return;
  for (const style of styles) {
    if (style) {
      const expression = inspect(style.expression);
      context.report({
        data: {expression},
        message: template,
        node: style.node,
      });
    }
  }
}
