import {test as nodeTest} from 'node:test';
import type {TestFn, TestOptions} from 'node:test';

// Registration-style wrapper around node:test's `test` for this
// package's test files. Under @types/node, `test()` returns
// Promise<void>, so every top-level registration reads as a floating
// promise — but that promise is a duplicate completion signal: the
// node:test runner itself queues the test, runs it, reports any
// failure, and sets the process exit code. Awaiting each registration
// at module top level would stall registration of the remaining
// tests on each test's completion, and `void` is banned as an escape
// hatch (issue #86), so the genuine handling is an explicit rejection
// handler on the runner-owned promise, attached here in one place.
export function test(name: string, fn: TestFn): void;
export function test(name: string, options: TestOptions, fn: TestFn): void;
export function test(
  name: string,
  optionsOrFn: TestOptions | TestFn,
  fn?: TestFn,
): void {
  const completed =
    typeof optionsOrFn === 'function'
      ? nodeTest(name, optionsOrFn)
      : nodeTest(name, optionsOrFn, fn);
  // The runner has already recorded and reported any failure by the
  // time this promise settles; the handler exists so the duplicate
  // signal is explicitly handled rather than discarded.
  completed.catch(() => null);
}
