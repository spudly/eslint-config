import {inspect} from 'node:util';

import type {Rule} from 'eslint';

import {type AstNode} from '../../ast-node.js';

type StyleList = {expression: unknown; node: AstNode}[] | undefined;

/** Report each collected style expression with the rule's template. */
export function reportStyles(
  context: Rule.RuleContext,
  styles: StyleList,
  template: string,
): void {
  if (!styles) return;
  for (const style of styles) {
    const expression = inspect(style.expression);
    context.report({
      data: {expression},
      message: template,
      node: style.node,
    });
  }
}
