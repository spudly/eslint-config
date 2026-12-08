import fs from 'node:fs';
import path from 'node:path';

const SOURCE_EXTENSIONS = new Set(['ts', 'tsx', 'js', 'jsx', 'cjs', 'mjs']);
const TEST_FILE = /^(.+)\.test(?:\.e2e)?\.([^.]+)$/u;
const STORIES_FILE = /^(.+)\.stories\.([^.]+)$/u;
const STEPS_FILE = /^(.+)\.test\.steps\.md$/u;

export type DirectoryListing = {
  files: string[];
  snapshotFiles: string[];
};

function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  return dot === -1 ? '' : fileName.slice(dot + 1);
}

function isTestLike(fileName: string): boolean {
  return TEST_FILE.test(fileName) || STORIES_FILE.test(fileName);
}

/** Base name of a source file, or null when the file is not a source file. */
export function sourceBaseOf(fileName: string): string | null {
  if (isTestLike(fileName) || STEPS_FILE.test(fileName)) return null;
  if (!SOURCE_EXTENSIONS.has(extensionOf(fileName))) return null;
  return fileName.slice(0, fileName.length - extensionOf(fileName).length - 1);
}

/**
 * Base a non-lintable companion file claims to test, or null when
 * the file is not one. Only `*.test.steps.md` files qualify:
 * ESLint never lints them, so a directory scan from a linted
 * sibling is the only way they can be reported. Lintable
 * companions (`.test.*`, `.test.e2e.*`, `.stories.*`) report
 * themselves via `companionBaseOf` when they are linted.
 */
export function nonLintableCompanionBaseOf(fileName: string): string | null {
  const steps = STEPS_FILE.exec(fileName);
  return steps?.[1] ?? null;
}

/** Base a companion file claims to test, or null when it is not a companion. */
export function companionBaseOf(fileName: string): string | null {
  const steps = nonLintableCompanionBaseOf(fileName);
  if (steps !== null) return steps;
  const test = TEST_FILE.exec(fileName);
  if (test?.[1] !== undefined && SOURCE_EXTENSIONS.has(test[2] ?? '')) {
    return test[1];
  }
  const stories = STORIES_FILE.exec(fileName);
  if (stories?.[1] !== undefined && SOURCE_EXTENSIONS.has(stories[2] ?? '')) {
    return stories[1];
  }
  return null;
}

function readSnapshotFiles(directory: string): string[] {
  try {
    return fs
      .readdirSync(path.join(directory, '__snapshots__'), {
        withFileTypes: true,
      })
      .filter(entry => entry.isFile())
      .map(entry => entry.name);
  } catch {
    return [];
  }
}

export function readListing(directory: string): DirectoryListing | null {
  try {
    const files = fs
      .readdirSync(directory, {withFileTypes: true})
      .filter(entry => entry.isFile())
      .map(entry => entry.name);
    return {files, snapshotFiles: readSnapshotFiles(directory)};
  } catch {
    return null;
  }
}

export function snapshotMatches(
  fileName: string,
  sourceBases: Set<string>,
): boolean {
  for (const base of sourceBases) {
    if (fileName === base) return true;
    if (
      fileName.startsWith(base) &&
      (fileName[base.length] === '-' || fileName[base.length] === '.')
    ) {
      return true;
    }
  }
  return false;
}
