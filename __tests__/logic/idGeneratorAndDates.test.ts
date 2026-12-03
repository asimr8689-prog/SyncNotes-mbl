import { describe, expect, it } from "../../scripts/testShim";
import { createIdGenerator } from "../../src/utils/idGenerator";
import { formatRelativeTime, formatTime } from "../../src/utils/dateUtils";

describe("createIdGenerator", () => {
  it("never produces the same id twice across many calls", () => {
    const generate = createIdGenerator();
    const ids = new Set<string>();
    for (let i = 0; i < 500; i += 1) ids.add(generate("note"));
    expect(ids.size).toBe(500);
  });

  it("prefixes the id with the given string", () => {
    const generate = createIdGenerator();
    expect(generate("folder").startsWith("folder_")).toBe(true);
  });

  it("is deterministic given a fixed random source (for reproducible tests)", () => {
    const genA = createIdGenerator(() => 0.5);
    const genB = createIdGenerator(() => 0.5);
    // Both start a fresh counter at 0, so their first id's random/counter
    // parts match even though the embedded timestamp may differ by a tick.
    const a = genA("x").split("_");
    const b = genB("x").split("_");
    expect(a[2]).toBe(b[2]); // counter part
    expect(a[3]).toBe(b[3]); // random part
  });
});

describe("formatRelativeTime", () => {
  it("reports just now for sub-minute differences", () => {
    const now = 1_000_000;
    expect(formatRelativeTime(now - 10_000, now)).toBe("Just now");
  });

  it("reports minutes for sub-hour differences", () => {
    const now = 1_000_000_000;
    expect(formatRelativeTime(now - 5 * 60_000, now)).toBe("5m ago");
  });

  it("reports hours for sub-day differences", () => {
    const now = 1_000_000_000;
    expect(formatRelativeTime(now - 3 * 3_600_000, now)).toBe("3h ago");
  });

  it("reports days for differences under a week", () => {
    const now = 1_000_000_000;
    expect(formatRelativeTime(now - 2 * 86_400_000, now)).toBe("2d ago");
  });
});

describe("formatTime", () => {
  it("formats midnight as 12:00 AM", () => {
    const midnight = new Date(2026, 0, 1, 0, 0).getTime();
    expect(formatTime(midnight)).toBe("12:00 AM");
  });

  it("formats noon as 12:00 PM", () => {
    const noon = new Date(2026, 0, 1, 12, 0).getTime();
    expect(formatTime(noon)).toBe("12:00 PM");
  });

  it("pads single-digit minutes", () => {
    const time = new Date(2026, 0, 1, 9, 5).getTime();
    expect(formatTime(time)).toBe("9:05 AM");
  });
});
