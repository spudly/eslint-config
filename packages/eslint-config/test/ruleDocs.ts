// Parser for the per-rule markdown fixtures in test/rules/ — files
// that are documentation and behavior tests at the same time. The
// format is deliberately small and strict: `# Rule: <ruleId>`, then
// `## Rule Description` (one or two plain sentences), `## Configuration`
// (a js fence holding the rule's severity entry), `## Test setup`
// (Export and File lines), and `## Bad` / `## Good` js fences whose
// snippets must / must not trigger the rule. A rule no snippet can
// trigger replaces Bad/Good with `## Not snippet-testable` plus the
// concrete reason. Anything malformed throws an error naming the
// file, so a broken fixture fails loudly instead of testing nothing.

const SECTION_ORDER = ['Rule Description', 'Configuration', 'Test setup'];
const FENCE = /^```(\w*)$/;

function fail(fileLabel: string, message: string): never {
  throw new Error(`${fileLabel}: ${message}`);
}

function extractFence(fileLabel: string, sectionName: string, lines: string[]) {
  const open = lines.findIndex(line => FENCE.test(line.trim()));
  if (open === -1) {
    fail(fileLabel, `section "${sectionName}" has no code fence`);
  }
  const close = lines.findIndex(
    (line, index) => index > open && line.trim() === '```',
  );
  if (close === -1) {
    fail(fileLabel, `section "${sectionName}" has an unterminated code fence`);
  }
  return lines
    .slice(open + 1, close)
    .join('\n')
    .trim();
}

function sectionText(lines: string[]) {
  return lines.join('\n').trim();
}

function readSections(lines: string[], fileLabel: string) {
  const sections = new Map<string, string[]>();
  let current: string | null = null;
  for (const line of lines) {
    const heading = /^## (.+)$/.exec(line);
    if (heading) {
      current = (heading[1] ?? '').trim();
      if (sections.has(current)) {
        fail(fileLabel, `duplicate section "${current}"`);
      }
      sections.set(current, []);
    } else if (current !== null) {
      sections.get(current)?.push(line);
    }
  }
  for (const name of SECTION_ORDER) {
    if (!sections.has(name)) {
      fail(fileLabel, `missing section "${name}"`);
    }
  }
  return sections;
}

function parseTestSetup(lines: string[], fileLabel: string) {
  const setup = new Map<string, string>();
  for (const line of lines) {
    const entry = /^- (Export|File|Real file): (.+)$/.exec(line.trim());
    if (entry?.[1] && entry[2]) setup.set(entry[1], entry[2].trim());
  }
  const exportName = setup.get('Export');
  const fileName = setup.get('File');
  if (exportName === undefined || fileName === undefined) {
    fail(fileLabel, 'Test setup needs "- Export: ..." and "- File: ..."');
  }
  const realFileRaw = setup.get('Real file');
  if (
    realFileRaw !== undefined &&
    realFileRaw !== 'yes' &&
    realFileRaw !== 'no'
  ) {
    fail(fileLabel, '"- Real file:" must be "yes" or "no" when present');
  }
  return {exportName, fileName, realFile: realFileRaw === 'yes'};
}

type RuleDocBase = {
  ruleId: string;
  description: string;
  fileLabel: string;
  exportName: string;
  fileName: string;
  realFile: boolean;
};

export type RuleDoc = RuleDocBase & {
  notTestable?: string;
  bad?: string;
  good?: string;
};

function finishDoc(
  sections: Map<string, string[]>,
  fileLabel: string,
  base: RuleDocBase,
): RuleDoc {
  if (sections.has('Not snippet-testable')) {
    if (sections.has('Bad') || sections.has('Good')) {
      fail(fileLabel, 'has both "Not snippet-testable" and Bad/Good');
    }
    const rationale = sectionText(sections.get('Not snippet-testable') ?? []);
    if (rationale === '') {
      fail(fileLabel, 'section "Not snippet-testable" is empty');
    }
    return {...base, notTestable: rationale};
  }
  if (!sections.has('Bad') || !sections.has('Good')) {
    fail(fileLabel, 'missing "Bad"/"Good" (or "Not snippet-testable")');
  }
  const bad = extractFence(fileLabel, 'Bad', sections.get('Bad') ?? []);
  const good = extractFence(fileLabel, 'Good', sections.get('Good') ?? []);
  if (bad === '' || good === '') {
    fail(fileLabel, 'Bad and Good snippets must not be empty');
  }
  return {...base, bad, good};
}

function readRuleId(lines: string[], fileLabel: string): string {
  const title = lines.find(line => line.trim() !== '');
  const ruleId = /^# Rule: (\S+)$/.exec(title?.trim() ?? '')?.[1];
  if (ruleId === undefined) {
    fail(fileLabel, 'first line must be "# Rule: <ruleId>"');
  }
  return ruleId;
}

export function parseRuleDoc(source: string, fileLabel: string): RuleDoc {
  const lines = source.split('\n');
  const ruleId = readRuleId(lines, fileLabel);
  const sections = readSections(lines.slice(1), fileLabel);
  const description = sectionText(sections.get('Rule Description') ?? []);
  if (description === '') {
    fail(fileLabel, 'section "Rule Description" is empty');
  }
  const configuration = extractFence(
    fileLabel,
    'Configuration',
    sections.get('Configuration') ?? [],
  );
  if (!configuration.includes(ruleId)) {
    fail(fileLabel, 'Configuration block does not show the rule entry');
  }
  const base = {
    ruleId,
    description,
    fileLabel,
    ...parseTestSetup(sections.get('Test setup') ?? [], fileLabel),
  };
  return finishDoc(sections, fileLabel, base);
}

export function ruleIdForPath(relativePath: string) {
  // test/rules/core/<rule>.md -> <rule> (ESLint core rules);
  // test/rules/<plugin>/<rule>.md -> <plugin>/<rule>. A rule name
  // may itself contain a slash (n/prefer-promises/fs lives at
  // test/rules/n/prefer-promises/fs.md): the plugin is the first
  // segment and the rule is the rest.
  const parts = relativePath.split('/');
  const file = (parts.at(-1) ?? '').replace(/\.md$/, '');
  if (parts.at(-2) === 'core') return file;
  return `${parts[0] ?? ''}/${[...parts.slice(1, -1), file].join('/')}`;
}
