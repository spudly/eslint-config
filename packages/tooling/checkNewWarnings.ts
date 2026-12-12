/**
 * check-new-warnings primitives (issue #138): intersect ESLint's
 * JSON results with a pull request's diff so only warnings on
 * lines the PR added or changed are reported. Pure data in, data
 * out — the CLI runs git and ESLint and feeds both results here.
 */

export type EslintMessage = {
  column: number;
  line: number;
  message: string;
  ruleId: string | null;
  severity: number;
};

export type EslintFileResult = {
  filePath: string;
  messages: EslintMessage[];
};

export type NewWarning = {
  column: number;
  filePath: string;
  line: number;
  message: string;
  ruleId: string | null;
};

/**
 * ESLint severity for a warning (2 is an error, gated elsewhere).
 */
const WARNING_SEVERITY = 1;

const HUNK_HEADER = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/;

/**
 * Parse a unified diff into the set of new-side line numbers each
 * file gained: every `+` line inside a hunk, tracked by walking
 * the hunk's new-side counter over context and added lines.
 */
export function parseAddedLines(diff: string): Map<string, Set<number>> {
  const added = new Map<string, Set<number>>();
  let file: string | null = null;
  let newLine = 0;
  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ ')) {
      const path = line.slice(4).trim();
      file = path === '/dev/null' ? null : path.replace(/^b\//, '');
      if (file !== null && !added.has(file)) {
        added.set(file, new Set());
      }
      continue;
    }
    const hunk = HUNK_HEADER.exec(line);
    if (hunk?.[1] !== undefined) {
      newLine = Number(hunk[1]);
      continue;
    }
    if (file === null) {
      continue;
    }
    if (line.startsWith('+')) {
      added.get(file)?.add(newLine);
      newLine += 1;
    } else if (!line.startsWith('-') && !line.startsWith('\\')) {
      newLine += 1;
    }
  }
  return added;
}

/**
 * Parse ESLint's JSON formatter output into file results.
 */
export function parseEslintResults(text: string): EslintFileResult[] {
  return JSON.parse(text) as EslintFileResult[];
}

function relativePath(filePath: string, root: string): string {
  const prefix = root.endsWith('/') ? root : `${root}/`;
  return filePath.startsWith(prefix) ? filePath.slice(prefix.length) : filePath;
}

/**
 * The warnings (severity 1) from ESLint's results that fall on a
 * line the diff added or changed. Errors are excluded: they fail
 * the plain lint step already, so this gate owns warnings only.
 * `root` is stripped from absolute result paths before matching
 * the diff's repo-relative paths.
 */
export function findNewWarnings(
  results: EslintFileResult[],
  addedLines: Map<string, Set<number>>,
  root: string,
): NewWarning[] {
  const hits: NewWarning[] = [];
  for (const result of results) {
    const filePath = relativePath(result.filePath, root);
    const lines = addedLines.get(filePath);
    if (!lines) {
      continue;
    }
    for (const message of result.messages) {
      if (message.severity === WARNING_SEVERITY && lines.has(message.line)) {
        hits.push({
          column: message.column,
          filePath,
          line: message.line,
          message: message.message,
          ruleId: message.ruleId,
        });
      }
    }
  }
  return hits.sort(compareWarnings);
}

function compareWarnings(a: NewWarning, b: NewWarning): number {
  return (
    a.filePath.localeCompare(b.filePath) ||
    a.line - b.line ||
    a.column - b.column
  );
}

/**
 * One report line per hit, in the compiler-style `file:line:col` form.
 */
export function formatNewWarning(warning: NewWarning): string {
  const rule = warning.ruleId ? ` (${warning.ruleId})` : '';
  return `${warning.filePath}:${warning.line}:${warning.column} warning ${warning.message}${rule}`;
}
