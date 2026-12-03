/**
 * Lightweight, dependency-free unique id generator. Not cryptographically
 * secure, but sufficient for local-only primary keys in this app and easy
 * to unit test deterministically by injecting a custom random source.
 */
export function createIdGenerator(randomSource: () => number = Math.random) {
  let counter = 0;
  return function generateId(prefix = "id"): string {
    counter += 1;
    const randomPart = Math.floor(randomSource() * 1_000_000_000).toString(36);
    const timePart = Date.now().toString(36);
    return `${prefix}_${timePart}_${counter.toString(36)}_${randomPart}`;
  };
}

export const generateId = createIdGenerator();
