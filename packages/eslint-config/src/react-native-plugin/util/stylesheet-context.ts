import type {Rule} from 'eslint';

// AST nodes are handled structurally in the vendored code, so this
// alias is intentionally `any` (same as the untyped upstream source).
export type AstNode = any;

export type StyleExpression = {
  expression: Record<string, unknown>;
  node: AstNode;
};

let currentContent: Rule.RuleContext;

export function setCurrentContent(context: Rule.RuleContext): void {
  currentContent = context;
}

export function getSourceCodeText(node: AstNode): string {
  return currentContent.sourceCode.getText(node);
}
