// Materialization for fixtures tagged `- Real file: yes` in their
// `## Test setup` section (issue #116). Type-aware rules (above all
// the @typescript-eslint rules in the `typescript` export) need a
// real on-disk project for projectService: snippet probes against
// virtual files return parse fatals, so those fixtures' Bad/Good
// snippets are written as real files into a temporary folder inside
// this package, alongside a shared strict tsconfig, and linted via
// their real paths. The markdown files stay the single source of
// truth — the materialized files are generated copies.
//
// The folder is gitignored (the root .gitignore `.tmp-*/` pattern),
// excluded from this repo's own lint (root eslint.config.ts), wiped
// at materialization time (a stale folder from an interrupted run
// never survives), and removed when the test process exits.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

import type {RuleDoc} from './ruleDocs.ts';

export const realFileDir = fileURLToPath(
  new URL('../.tmp-real-file-fixtures', import.meta.url),
);

export type MaterializedFixture = {
  fixture: RuleDoc;
  badPath: string;
  goodPath: string;
};

function slugFor(ruleId: string) {
  return ruleId.replace(/^@/, '').replaceAll('/', '-');
}

function materializeFixture(
  fixture: RuleDoc,
  files: string[],
): MaterializedFixture {
  const extension = path.extname(fixture.fileName);
  const slug = slugFor(fixture.ruleId);
  const badPath = path.join(realFileDir, `${slug}.bad${extension}`);
  const goodPath = path.join(realFileDir, `${slug}.good${extension}`);
  fs.writeFileSync(badPath, `${fixture.bad ?? ''}\n`);
  fs.writeFileSync(goodPath, `${fixture.good ?? ''}\n`);
  files.push(path.basename(badPath), path.basename(goodPath));
  return {fixture, badPath, goodPath};
}

function writeRealFileTsConfig(files: string[]) {
  // The samples are enumerated in `files`, not `include`:
  // @typescript/typescript6's project service does not surface files
  // through include-glob expansion reliably (see ts7Consumer.test.ts).
  fs.writeFileSync(
    path.join(realFileDir, 'tsconfig.json'),
    `${JSON.stringify(
      {
        compilerOptions: {
          strict: true,
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'bundler',
          jsx: 'react-jsx',
          noEmit: true,
          types: ['node'],
        },
        files,
      },
      null,
      2,
    )}\n`,
  );
}

export function materializeRealFileFixtures(
  fixtures: RuleDoc[],
): MaterializedFixture[] {
  // Wipe any stale folder from an interrupted run first.
  fs.rmSync(realFileDir, {recursive: true, force: true});
  const tagged = fixtures.filter(
    fixture => fixture.realFile && fixture.bad !== undefined,
  );
  if (tagged.length === 0) return [];
  fs.mkdirSync(realFileDir, {recursive: true});
  const files: string[] = [];
  const materialized = tagged.map(fixture =>
    materializeFixture(fixture, files),
  );
  writeRealFileTsConfig(files);
  return materialized;
}

export function removeRealFileFixtures() {
  fs.rmSync(realFileDir, {recursive: true, force: true});
}
