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
        const sourceCode = context.sourceCode;
        return {
          Program(node: AST.Program) {
            const reportRun = (run: Comment[]) => {
              const first = run[0];
              const last = run.at(-1);
              if (!first?.loc || !last?.loc || run.length <= max) return;
              context.report({
                loc: {start: first.loc.start, end: last.loc.end},
                messageId: 'tooLong',
                data: {count: String(run.length), max: String(max)},
              });
            };
            // A trailing comment shares its line with code, so it
            // neither starts nor continues a run: only standalone
            // line comments (nothing but whitespace before them)
            // count toward a run.
            // The generic SourceCode type does not expose getText,
            // so call it through this structural cast.
            const textLines = (
              sourceCode as unknown as {getText(): string}
            )
              .getText()
              .split('\n');
            const isStandalone = (comment: Comment) => {
              if (!comment.loc) return false;
              const line = textLines[comment.loc.start.line - 1] ?? '';
              return line.slice(0, comment.loc.start.column).trim() === '';
            };
            let run: Comment[] = [];
            for (const comment of node.comments ?? []) {
              if (comment.type === 'Block') {
                reportRun(run);
                run = [];
                if (!comment.loc) continue;
                const count =
                  comment.loc.end.line - comment.loc.start.line + 1;
                if (count > max) {
                  context.report({
                    loc: comment.loc,
                    messageId: 'tooLong',
                    data: {count: String(count), max: String(max)},
                  });
                }
                continue;
              }
              if (!isStandalone(comment) || !comment.loc) {
                reportRun(run);
                run = [];
                continue;
              }
              const previous = run.at(-1);
              if (
                previous?.loc &&
                comment.loc.start.line === previous.loc.end.line + 1
              ) {
                run.push(comment);
              } else {
                reportRun(run);
                run = [comment];
              }
            }
            reportRun(run);
          },
        };
      },
    },
  },
};

export default maxCommentLinesPlugin;
