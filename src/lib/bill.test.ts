import { describe, expect, it } from "vitest";
import {
  allocate,
  calculateBill,
  parseDollarsToCents,
  type Item,
  type Person,
} from "./bill";

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe("allocate", () => {
  it("splits evenly when it divides cleanly", () => {
    expect(allocate(300, [1, 1, 1])).toEqual([100, 100, 100]);
  });

  it("hands out leftover cents so the parts sum to the total", () => {
    const parts = allocate(100, [1, 1, 1]);
    expect(parts.sort((a, b) => b - a)).toEqual([34, 33, 33]);
    expect(sum(parts)).toBe(100);
  });

  it("is proportional to the weights", () => {
    expect(allocate(1000, [1, 3])).toEqual([250, 750]);
  });

  it("splits evenly when every weight is zero", () => {
    expect(allocate(10, [0, 0, 0])).toEqual([4, 3, 3]);
  });

  it("always sums exactly, for many awkward inputs", () => {
    for (let total = 0; total <= 300; total += 7) {
      for (const weights of [[1], [1, 2, 3], [0.5, 0.25, 0.25], [7, 0, 13]]) {
        expect(sum(allocate(total, weights))).toBe(total);
      }
    }
  });

  it("rejects non-integer totals and negative weights", () => {
    expect(() => allocate(1.5, [1])).toThrow(RangeError);
    expect(() => allocate(10, [-1, 2])).toThrow(RangeError);
  });
});

describe("parseDollarsToCents", () => {
  it("parses plain and prefixed amounts", () => {
    expect(parseDollarsToCents("12")).toBe(1200);
    expect(parseDollarsToCents("12.5")).toBe(1250);
    expect(parseDollarsToCents("$3.99")).toBe(399);
    expect(parseDollarsToCents("1,234.10")).toBe(123410);
    expect(parseDollarsToCents(" 0.05 ")).toBe(5);
  });

  it("rejects invalid text", () => {
    expect(parseDollarsToCents("")).toBeNull();
    expect(parseDollarsToCents("abc")).toBeNull();
    expect(parseDollarsToCents("1.234")).toBeNull();
    expect(parseDollarsToCents("-5")).toBeNull();
  });
});

describe("calculateBill", () => {
  const alice: Person = { id: "a", name: "Alice" };
  const bob: Person = { id: "b", name: "Bob" };
  const cara: Person = { id: "c", name: "Cara" };
  const people = [alice, bob, cara];

  it("charges each item only to the people who shared it", () => {
    const items: Item[] = [
      { id: "1", name: "Pizza", cents: 3000, assignedTo: ["a", "b", "c"] },
      { id: "2", name: "Wine", cents: 4000, assignedTo: ["a", "b"] },
      { id: "3", name: "Salad", cents: 1000, assignedTo: ["c"] },
    ];
    const r = calculateBill(people, items, { taxPercent: 0, tipPercent: 0 });
    expect(r.people.map((p) => p.subtotalCents)).toEqual([
      1000 + 2000 + 0, // Alice: pizza third + wine half
      1000 + 2000,     // Bob
      1000 + 1000,     // Cara: pizza third + salad
    ]);
    expect(r.subtotalCents).toBe(8000);
  });

  it("splits a shared item's cents without losing any", () => {
    const items: Item[] = [{ id: "1", name: "Bread", cents: 100, assignedTo: ["a", "b", "c"] }];
    const r = calculateBill(people, items, { taxPercent: 0, tipPercent: 0 });
    expect(sum(r.people.map((p) => p.subtotalCents))).toBe(100);
  });

  it("applies tax and tip in proportion to each person's subtotal", () => {
    const items: Item[] = [
      { id: "1", name: "Steak", cents: 3000, assignedTo: ["a"] },
      { id: "2", name: "Soup", cents: 1000, assignedTo: ["b"] },
    ];
    const r = calculateBill(
      [alice, bob],
      items,
      { taxPercent: 10, tipPercent: 20 },
    );
    expect(r.subtotalCents).toBe(4000);
    expect(r.taxCents).toBe(400);
    expect(r.tipCents).toBe(800);
    expect(r.totalCents).toBe(5200);
    // Alice ordered 75% of the subtotal, so she pays 75% of tax and tip.
    expect(r.people[0].taxCents).toBe(300);
    expect(r.people[0].tipCents).toBe(600);
    expect(r.people[1].taxCents).toBe(100);
    expect(r.people[1].tipCents).toBe(200);
  });

  it("always adds up: person totals equal the bill total", () => {
    const items: Item[] = [
      { id: "1", name: "A", cents: 1999, assignedTo: ["a", "b", "c"] },
      { id: "2", name: "B", cents: 743, assignedTo: ["b"] },
      { id: "3", name: "C", cents: 2501, assignedTo: ["a", "c"] },
    ];
    for (const taxPercent of [0, 6.75, 8.875]) {
      for (const tipPercent of [0, 15, 18.5, 20]) {
        const r = calculateBill(people, items, { taxPercent, tipPercent });
        expect(sum(r.people.map((p) => p.totalCents))).toBe(r.totalCents);
        expect(sum(r.people.map((p) => p.taxCents))).toBe(r.taxCents);
        expect(sum(r.people.map((p) => p.tipCents))).toBe(r.tipCents);
      }
    }
  });

  it("reports items with nobody assigned and leaves them out", () => {
    const items: Item[] = [
      { id: "1", name: "Orphan", cents: 500, assignedTo: [] },
      { id: "2", name: "Gone", cents: 700, assignedTo: ["removed-person"] },
      { id: "3", name: "Fine", cents: 300, assignedTo: ["a"] },
    ];
    const r = calculateBill([alice], items, { taxPercent: 0, tipPercent: 0 });
    expect(r.unassignedItemIds).toEqual(["1", "2"]);
    expect(r.subtotalCents).toBe(300);
  });

  it("handles an empty bill", () => {
    const r = calculateBill(people, [], { taxPercent: 10, tipPercent: 18 });
    expect(r.totalCents).toBe(0);
    expect(r.people.every((p) => p.totalCents === 0)).toBe(true);
  });
});
