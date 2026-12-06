import type {Rule} from 'eslint';

// AST nodes are handled structurally in the vendored code; the
// typed structural AstNode from the shared ast-node module is the
// one narrowing point (the same view the sibling stylesheet
// modules import directly), so every consumer of this module works
// with typed nodes instead of the old local `any` alias.
import type {AstNode} from '../../ast-node.js';

export type {AstNode} from '../../ast-node.js';

export type StyleExpression = {
  expression: Record<string, unknown>;
  node: AstNode;
};

let currentContent: Rule.RuleContext;

export function setCurrentContent(context: Rule.RuleContext): void {
  currentContent = context;
}

// The ESLint SourceCode APIs expect the parser's concrete node
// types; AstNode is this codebase's structural view of the same
// nodes, so crossing that API boundary converts between the two
// views (the same conversion component-utils makes).
type SourceCode = Rule.RuleContext['sourceCode'];
type EslintNode = Parameters<SourceCode['getText']>[0];

function toEslintNode(node: AstNode): EslintNode {
  return node as unknown as EslintNode;
}

export function getSourceCodeText(node: AstNode): string {
  return currentContent.sourceCode.getText(toEslintNode(node));
}
