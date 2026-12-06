import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {URL, fileURLToPath} from 'node:url';

import {ESLint} from 'eslint';
import type {Linter} from 'eslint';

import {test} from './nodeTest.ts';
import {
  EXPORTS,
  REAL_FILE_EXPORTS,
  loadEnabledRules,
  severityOf,
} from './enabledRules.ts';
import {
  materializeRealFileFixtures,
  removeRealFileFixtures,
} from './realFileFixtures.ts';
import type {MaterializedFixture} from './realFileFixtures.ts';
import {parseRuleDoc, ruleIdForPath} from './ruleDocs.ts';
import type {RuleDoc} from './ruleDocs.ts';

// Markdown-driven rule behavior tests: every enabled rule has one
// markdown file under test/rules/ that is its documentation AND
// its behavior fixture. The parser (ruleDocs.ts) turns each file
// into a test: the Bad snippet must trigger the rule and the Good
// snippet must not, both linted with the real ESLint class under
// the composed export the file names. Other rules firing on a
// snippet is fine — cross-fire is expected; only the named rule
// is asserted. A fatal parse error in either snippet fails it.

const rulesDir = fileURLToPath(new URL('rules', import.meta.url));

const fixtures = (fs.readdirSync(rulesDir, {recursive: true}) as string[])
  .filter(name => name.endsWith('.md'))
  .sort()
  .map(relativePath => {
    const source = fs.readFileSync(path.join(rulesDir, relativePath), 'utf8');
    const fixture = parseRuleDoc(source, `test/rules/${relativePath}`);
    assert.equal(
      fixture.ruleId,
      ruleIdForPath(relativePath),
      `${fixture.fileLabel}: title rule does not match the file path`,
    );
    return fixture;
  });

// Parsing scaffold only (JSX on): the exports under test carry
// rules and plugins, not parser options. The source type is left to
// ESLint's per-extension defaults on purpose — a few core rules
// (no-with, no-octal, no-dupe-args) can only trigger in the sloppy
// mode of a .cjs fixture, which a forced 'module' would make a parse
// error instead of a lint report.
const jsxScaffold: Linter.Config = {
  languageOptions: {parserOptions: {ecmaFeatures: {jsx: true}}},
};

// Fixtures tagged `- Real file: yes` (issue #116) are materialized
// as real files in a real on-disk project before any test runs, and
// the folder is removed when this test process exits.
const materialized = materializeRealFileFixtures(fixtures);
const materializedByRule = new Map<string, MaterializedFixture>(
  materialized.map(entry => [entry.fixture.ruleId, entry]),
);
process.on('exit', removeRealFileFixtures);

const eslintByExport = new Map<string, ESLint>();
function eslintFor(exportName: string) {
  const cached = eslintByExport.get(exportName);
  if (cached) return cached;
  const blocks =
    EXPORTS[exportName as keyof typeof EXPORTS] ??
    REAL_FILE_EXPORTS[exportName as keyof typeof REAL_FILE_EXPORTS];
  const config: Linter.Config[] = [jsxScaffold, ...blocks];
  // This repo does not install jest itself, so the version is
  // pinned via settings (consumers with jest installed get
  // auto-detection).
  if (exportName === 'jest') {
    config.push({settings: {jest: {version: 30}}});
  }
  const eslint = new ESLint({
    overrideConfig: config,
    overrideConfigFile: true,
  });
  eslintByExport.set(exportName, eslint);
  return eslint;
}

async function messagesFor(fixture: RuleDoc, code: string) {
  const [result] = await eslintFor(fixture.exportName).lintText(code, {
    filePath: fixture.fileName,
  });
  return result?.messages ?? [];
}

async function messagesForRealFile(fixture: RuleDoc, filePath: string) {
  const results = await eslintFor(fixture.exportName).lintFiles([filePath]);
  const result = results.find(entry => entry.filePath === filePath);
  return result?.messages ?? [];
}

function assertBadGood(
  fixture: RuleDoc,
  bad: Awaited<ReturnType<typeof messagesFor>>,
  good: Awaited<ReturnType<typeof messagesFor>>,
) {
  assert.ok(
    !bad.some(message => message.fatal),
    `${fixture.ruleId}: Bad snippet has a fatal parse error: ${bad.find(message => message.fatal)?.message ?? ''}`,
  );
  assert.ok(
    bad.some(message => message.ruleId === fixture.ruleId),
    `${fixture.ruleId}: Bad snippet did not trigger the rule (got: ${bad.map(message => message.ruleId).join(', ') || 'nothing'})`,
  );
  assert.ok(
    !good.some(message => message.fatal),
    `${fixture.ruleId}: Good snippet has a fatal parse error: ${good.find(message => message.fatal)?.message ?? ''}`,
  );
  assert.ok(
    !good.some(message => message.ruleId === fixture.ruleId),
    `${fixture.ruleId}: Good snippet must not trigger the rule`,
  );
}

for (const fixture of fixtures) {
  const name = `rule ${fixture.ruleId}: bad triggers, good passes`;
  if (fixture.notTestable) {
    test(name, {skip: fixture.notTestable}, () => {
      // Documented skip: the fixture file itself carries the reason.
    });
    continue;
  }
  if (fixture.realFile) {
    test(name, async () => {
      const entry = materializedByRule.get(fixture.ruleId);
      assert.ok(entry, `${fixture.ruleId}: fixture was not materialized`);
      const bad = await messagesForRealFile(fixture, entry.badPath);
      const good = await messagesForRealFile(fixture, entry.goodPath);
      assertBadGood(fixture, bad, good);
    });
    continue;
  }
  test(name, async () => {
    const bad = await messagesFor(fixture, fixture.bad ?? '');
    const good = await messagesFor(fixture, fixture.good ?? '');
    assertBadGood(fixture, bad, good);
  });
}

test('rule fixtures: one markdown file per enabled rule', async () => {
  const enabled = await loadEnabledRules();
  const fixtureIds = new Set<string>(fixtures.map(fixture => fixture.ruleId));
  const missing = [...enabled.keys()].filter(id => !fixtureIds.has(id));
  // Real-file fixtures (issue #116) are exempt from the enumeration
  // path: their exports (e.g. `typescript`) are not enumerated, so a
  // tagged fixture is never "stale" here — its enablement is verified
  // by config calculation against its materialized path below. The
  // completeness direction (every enumerated rule has a fixture) is
  // unchanged.
  const stale = [...fixtureIds].filter(
    id =>
      !enabled.has(id) &&
      !fixtures.some(fixture => fixture.ruleId === id && fixture.realFile),
  );
  assert.deepEqual(
    missing,
    [],
    `enabled rules without a markdown fixture: ${missing.join(', ')}`,
  );
  assert.deepEqual(
    stale,
    [],
    `fixtures for rules no export enables: ${stale.join(', ')}`,
  );
  for (const fixture of fixtures) {
    if (fixture.realFile) {
      // calculateConfigForFile merges config blocks for the real
      // on-disk path without invoking the parser — no fatals — and
      // proves the named export enables the rule for that file.
      const entry = materializedByRule.get(fixture.ruleId);
      assert.ok(entry, `${fixture.ruleId}: fixture was not materialized`);
      const config = (await eslintFor(
        fixture.exportName,
      ).calculateConfigForFile(entry.badPath)) as
        {rules?: Record<string, unknown>} | undefined;
      assert.ok(
        severityOf(config?.rules?.[fixture.ruleId]) !== 'off' &&
          config?.rules?.[fixture.ruleId] !== undefined,
        `${fixture.ruleId}: export "${fixture.exportName}" does not enable it for the materialized path`,
      );
      continue;
    }
    assert.ok(
      enabled.get(fixture.ruleId)?.has(fixture.exportName),
      `${fixture.ruleId}: export "${fixture.exportName}" does not enable it`,
    );
  }
});
