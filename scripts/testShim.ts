/**
 * Minimal describe/it/expect shim used to actually execute the
 * framework-agnostic business-logic tests in __tests__/logic/ via `tsx`,
 * in environments (like this build sandbox) where npm install / Jest
 * cannot run because there is no network access to the npm registry.
 *
 * This is NOT a replacement for the real Jest suite in __tests__/ (which
 * covers components and SQLite-backed repositories too, and is written
 * against standard `jest`/`@testing-library/react-native` APIs so it runs
 * unmodified once `npm install && npm test` is available) - it only lets
 * the pure-logic subset run for real, right now, with zero dependencies.
 */

type TestFn = () => void | Promise<void>;

interface TestCase {
  name: string;
  fn: TestFn;
  suite: string;
}

const cases: TestCase[] = [];
let currentSuite = "(root)";

export function describe(name: string, body: () => void): void {
  const previous = currentSuite;
  currentSuite = previous === "(root)" ? name : `${previous} > ${name}`;
  body();
  currentSuite = previous;
}

export function it(name: string, fn: TestFn): void {
  cases.push({ name, fn, suite: currentSuite });
}

class ExpectationError extends Error {}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
  const aKeys = Object.keys(a as Record<string, unknown>);
  const bKeys = Object.keys(b as Record<string, unknown>);
  if (aKeys.length !== bKeys.length) return false;
  return aKeys.every((key) =>
    deepEqual((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key])
  );
}

export function expect(actual: unknown) {
  return {
    toBe(expected: unknown) {
      if (!Object.is(actual, expected)) {
        throw new ExpectationError(`Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
      }
    },
    toEqual(expected: unknown) {
      if (!deepEqual(actual, expected)) {
        throw new ExpectationError(
          `Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`
        );
      }
    },
    toBeTruthy() {
      if (!actual) throw new ExpectationError(`Expected truthy value but got ${JSON.stringify(actual)}`);
    },
    toBeFalsy() {
      if (actual) throw new ExpectationError(`Expected falsy value but got ${JSON.stringify(actual)}`);
    },
    toBeNull() {
      if (actual !== null) throw new ExpectationError(`Expected null but got ${JSON.stringify(actual)}`);
    },
    toContain(item: unknown) {
      if (!Array.isArray(actual) || !actual.some((x) => deepEqual(x, item))) {
        throw new ExpectationError(`Expected array to contain ${JSON.stringify(item)}`);
      }
    },
    toHaveLength(length: number) {
      const len = (actual as { length?: number })?.length;
      if (len !== length) throw new ExpectationError(`Expected length ${length} but got ${len}`);
    },
    toBeGreaterThan(expected: number) {
      if (!((actual as number) > expected)) {
        throw new ExpectationError(`Expected ${actual} to be greater than ${expected}`);
      }
    },
    toBeGreaterThanOrEqual(expected: number) {
      if (!((actual as number) >= expected)) {
        throw new ExpectationError(`Expected ${actual} to be >= ${expected}`);
      }
    },
  };
}

export async function runAll(): Promise<void> {
  let passed = 0;
  let failed = 0;

  for (const testCase of cases) {
    try {
      await testCase.fn();
      passed += 1;
      console.log(`  ✓ ${testCase.suite} > ${testCase.name}`);
    } catch (err) {
      failed += 1;
      const message = err instanceof Error ? err.message : String(err);
      console.log(`  ✗ ${testCase.suite} > ${testCase.name}`);
      console.log(`      ${message}`);
    }
  }

  console.log(`\n${passed} passed, ${failed} failed, ${passed + failed} total`);
  if (failed > 0) process.exitCode = 1;
}
