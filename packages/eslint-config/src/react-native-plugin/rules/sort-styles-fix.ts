import type {Rule} from 'eslint';

import {nodeChild, nodeLoc, rangeStart, type AstNode} from '../../ast-node.js';
import {astHelpers} from '../util/stylesheet.js';

import type {SortContext} from './sort-styles-helpers.js';

const {getStylePropertyIdentifier, isEitherShortHand} = astHelpers;

type SourceCode = Rule.RuleContext['sourceCode'];
// EslintNode: the parser's concrete node view (see component-related).
type EslintNode = Parameters<SourceCode['getCommentsBefore']>[0];

function toEslintNode(node: AstNode): EslintNode {
  return node as unknown as EslintNode;
}

function sortArray(ctx: SortContext, array: AstNode[]): AstNode[] {
  return [...array].sort((a, b) => {
    const identifierA = getStylePropertyIdentifier(a);
    const identifierB = getStylePropertyIdentifier(b);
    if (isEitherShortHand(identifierA, identifierB)) {
      return rangeStart(a) - rangeStart(b);
    }
    const sortOrder =
      identifierA < identifierB ? -1 : identifierA > identifierB ? 1 : 0;
    return sortOrder * (ctx.order === 'asc' ? 1 : -1);
  });
}

function arrayHasComments(ctx: SortContext, array: AstNode[]): boolean {
  return array.some(
    prop =>
      ctx.sourceCode.getCommentsBefore(toEslintNode(prop)).length +
        ctx.sourceCode.getCommentsAfter(toEslintNode(prop)).length >
      0,
  );
}

function buildFix(ctx: SortContext, array: AstNode[]) {
  return (fixer: Rule.RuleFixer) => {
    const sortedArray = sortArray(ctx, array);
    return array
      .map((item, i) => {
        const sortedItem = sortedArray[i];
        if (sortedItem && item !== sortedItem) {
          return fixer.replaceText(
            toEslintNode(item),
            ctx.sourceCode.getText(toEslintNode(sortedItem)),
          );
        }
        return null;
      })
      .filter(Boolean) as ReturnType<typeof fixer.replaceText>[];
  };
}

type ReportArgs = {
  array: AstNode[];
  current: AstNode;
  node: AstNode;
  prev: AstNode;
  type: string;
};

export function reportOutOfOrder(ctx: SortContext, args: ReportArgs): void {
  const {array, current, node, prev, type} = args;
  const currentName = getStylePropertyIdentifier(current);
  const prevName = getStylePropertyIdentifier(prev);
  const key = nodeChild(current, 'key');
  ctx.context.report({
    fix: arrayHasComments(ctx, array) ? undefined : buildFix(ctx, array),
    loc: key ? nodeLoc(key) : undefined,
    message: `Expected ${type} to be in ${ctx.order}ending order. '${currentName}' should be before '${prevName}'.`,
    node: toEslintNode(node),
  });
}
