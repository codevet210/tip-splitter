import { describe, expect, it } from "vitest";
import { computeSplit, formatCents, validateSplitInput } from "./calc";

describe("computeSplit", () => {
  it("calculates tip and total for a single person", () => {
    const r = computeSplit({ bill: 50, tipPercent: 20, people: 1 });
    expect(r.billCents).toBe(5000);
    expect(r.tipCents).toBe(1000);
    expect(r.totalCents).toBe(6000);
    expect(r.sharesCents).toEqual([6000]);
  });

  it("splits evenly when the total divides cleanly", () => {
    const r = computeSplit({ bill: 100, tipPercent: 0, people: 4 });
    expect(r.sharesCents).toEqual([2500, 2500, 2500, 2500]);
  });

  it("distributes leftover cents so shares sum exactly to the total", () => {
    // $10 with 18% tip = $11.80 = 1180 cents, split 3 ways = 393 r 1
    const r = computeSplit({ bill: 10, tipPercent: 18, people: 3 });
    expect(r.totalCents).toBe(1180);
    expect(r.sharesCents).toEqual([394, 393, 393]);
    expect(r.sharesCents.reduce((a, b) => a + b, 0)).toBe(r.totalCents);
  });

  it("always sums shares to the total for awkward inputs", () => {
    for (let people = 1; people <= 25; people++) {
      for (const bill of [0.01, 13.37, 99.99, 1234.56]) {
        for (const tipPercent of [0, 7.5, 15, 22.25]) {
          const r = computeSplit({ bill, tipPercent, people });
          const sum = r.sharesCents.reduce((a, b) => a + b, 0);
          expect(sum).toBe(r.totalCents);
          expect(r.sharesCents).toHaveLength(people);
        }
      }
    }
  });

  it("handles a zero bill", () => {
    const r = computeSplit({ bill: 0, tipPercent: 20, people: 2 });
    expect(r.totalCents).toBe(0);
    expect(r.sharesCents).toEqual([0, 0]);
  });

  it("rounds the tip to the nearest cent", () => {
    // 10.01 * 15% = 1.5015 -> 150 cents
    const r = computeSplit({ bill: 10.01, tipPercent: 15, people: 1 });
    expect(r.tipCents).toBe(150);
  });

  it("throws on invalid input", () => {
    expect(() => computeSplit({ bill: -1, tipPercent: 10, people: 1 })).toThrow(RangeError);
    expect(() => computeSplit({ bill: 10, tipPercent: 10, people: 0 })).toThrow(RangeError);
    expect(() => computeSplit({ bill: 10, tipPercent: 10, people: 2.5 })).toThrow(RangeError);
    expect(() => computeSplit({ bill: NaN, tipPercent: 10, people: 1 })).toThrow(RangeError);
  });
});

describe("validateSplitInput", () => {
  it("returns null for valid input", () => {
    expect(validateSplitInput({ bill: 20, tipPercent: 15, people: 2 })).toBeNull();
  });

  it("rejects tips over 100%", () => {
    expect(validateSplitInput({ bill: 20, tipPercent: 101, people: 2 })).not.toBeNull();
  });

  it("rejects more than 100 people", () => {
    expect(validateSplitInput({ bill: 20, tipPercent: 10, people: 101 })).not.toBeNull();
  });
});

describe("formatCents", () => {
  it("formats cents as US dollars", () => {
    expect(formatCents(1234)).toBe("$12.34");
    expect(formatCents(0)).toBe("$0.00");
    expect(formatCents(5)).toBe("$0.05");
  });
});
