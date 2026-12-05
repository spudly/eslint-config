import type {AST, ESLint} from 'eslint';

/**
 * The `max-comment-lines` plugin — a hand-written rule for this
 * package (issue #84). Long comment blocks belong in markdown
 * documentation, not in code, so no comment block may span more
 * than `max` lines (default 10). A block comment is measured by
 * its source span; a run of consecutive standalone line comments
 * counts as one block, so splitting a long comment into `//`
 * lines does not evade the cap.
 */
type Comment = NonNullable<AST.Program['comments']>[number];

type Position = {line: number; column: number};

type ReportContext = {
  report(descriptor: {
    loc: {start: Position; end: Position};
    messageId: string;
    data: {count: string; max: string};
  }): void;
};

type RunState = {
  context: ReportContext;
  max: number;
  textLines: string[];
  run: Comment[];
};

function reportRun(context: ReportContext, max: number, run: Comment[]): void {
  const first = run[0];
  const last = run.at(-1);
  if (!first?.loc || !last?.loc || run.length <= max) return;
  context.report({
    loc: {start: first.loc.start, end: last.loc.end},
    messageId: 'tooLong',
    data: {count: String(run.length), max: String(max)},
  });
}

function reportBlock(
  context: ReportContext,
  max: number,
  comment: Comment,
): void {
  if (!comment.loc) return;
  const count = comment.loc.end.line - comment.loc.start.line + 1;
  if (count <= max) return;
  context.report({
    loc: comment.loc,
    messageId: 'tooLong',
    data: {count: String(count), max: String(max)},
  });
}

// A trailing comment shares its line with code, so it neither
// starts nor continues a run: only standalone line comments
// (nothing but whitespace before them) count toward a run.
function isStandalone(textLines: string[], comment: Comment): boolean {
  if (!comment.loc) return false;
  const line = textLines[comment.loc.start.line - 1] ?? '';
  return line.slice(0, comment.loc.start.column).trim() === '';
}

function handleBlock(state: RunState, comment: Comment): void {
  reportRun(state.context, state.max, state.run);
  state.run = [];
  reportBlock(state.context, state.max, comment);
}

function handleLine(state: RunState, comment: Comment): void {
  if (!isStandalone(state.textLines, comment) || !comment.loc) {
    reportRun(state.context, state.max, state.run);
    state.run = [];
    return;
  }
  const previous = state.run.at(-1);
  if (previous?.loc && comment.loc.start.line === previous.loc.end.line + 1) {
    state.run.push(comment);
  } else {
    reportRun(state.context, state.max, state.run);
    state.run = [comment];
  }
}

function checkComments(
  context: ReportContext,
  max: number,
  comments: Comment[],
  textLines: string[],
): void {
  const state: RunState = {context, max, textLines, run: []};
  for (const comment of comments) {
    if (comment.type === 'Block') handleBlock(state, comment);
    else handleLine(state, comment);
  }
  reportRun(state.context, state.max, state.run);
}

const maxCommentLinesPlugin: ESLint.Plugin = {
  rules: {
    'max-comment-lines': {
      meta: {
        type: 'suggestion',
        docs: {
          description:
            'Disallow comment blocks longer than the configured maximum number of lines',
        },
        messages: {
          tooLong:
            'Comment block spans {{count}} lines, which exceeds the maximum of {{max}}. Move longer explanations into documentation.',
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
        const max = option.max ?? 10;
        // The generic SourceCode type does not expose getText,
        // so call it through this structural cast.
        const textLines = (context.sourceCode as unknown as {getText(): string})
          .getText()
          .split('\n');
        return {
          Program(node: AST.Program) {
            checkComments(context, max, node.comments ?? [], textLines);
          },
        };
      },
    },
  },
};

export default maxCommentLinesPlugin;
