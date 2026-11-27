/**
 * Bill-splitting logic. Pure functions, no React, fully unit-tested.
 *
 * Money is stored as integer cents everywhere. Every split uses the
 * largest-remainder method, so each breakdown adds up to the exact total.
 */

export interface Person {
  id: string;
  name: string;
}

export interface Item {
  id: string;
  name: string;
  /** Price in cents. */
  cents: number;
  /** Ids of the people sharing this item. Empty means unassigned. */
  assignedTo: string[];
}

export interface BillSettings {
  /** Sales tax, as a percentage of the subtotal (e.g. 8.25). */
  taxPercent: number;
  /** Tip, as a percentage of the subtotal (e.g. 18). */
  tipPercent: number;
}

export interface PersonBreakdown {
  id: string;
  name: string;
  subtotalCents: number;
  taxCents: number;
  tipCents: number;
  totalCents: number;
}

export interface BillResult {
  subtotalCents: number;
  taxCents: number;
  tipCents: number;
  totalCents: number;
  people: PersonBreakdown[];
  /** Items with no one assigned. They are left out of the split. */
  unassignedItemIds: string[];
}

/**
 * Split `total` into integer parts proportional to `weights`.
 * The parts always sum to exactly `total`. If every weight is zero, the
 * total is split evenly.
 */
export function allocate(total: number, weights: number[]): number[] {
  if (weights.length === 0) return [];
  if (!Number.isInteger(total)) throw new RangeError("allocate: total must be an integer");
  if (weights.some((w) => !Number.isFinite(w) || w < 0)) {
    throw new RangeError("allocate: weights must be finite and non-negative");
  }

  const weightSum = weights.reduce((a, b) => a + b, 0);
  const effective = weightSum === 0 ? weights.map(() => 1) : weights;
  const effectiveSum = weightSum === 0 ? weights.length : weightSum;

  const exact = effective.map((w) => (total * w) / effectiveSum);
  const parts = exact.map((x) => Math.floor(x));
  let leftover = total - parts.reduce((a, b) => a + b, 0);

  // Hand out the leftover cents to the parts that lost the most in rounding.
  const order = exact
    .map((x, i) => ({ i, frac: x - Math.floor(x) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  for (let k = 0; leftover > 0; k++, leftover--) {
    parts[order[k % order.length].i] += 1;
  }
  return parts;
}

/** Turn a typed dollar amount like "12.5" or "$3.99" into cents. Returns null if invalid. */
export function parseDollarsToCents(input: string): number | null {
  const cleaned = input.trim().replace(/^\$/, "").replace(/,/g, "");
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null;
  const [whole, frac = ""] = cleaned.split(".");
  return Number(whole) * 100 + Number(frac.padEnd(2, "0"));
}

export function calculateBill(
  people: Person[],
  items: Item[],
  settings: BillSettings,
): BillResult {
  const subtotals = new Map<string, number>(people.map((p) => [p.id, 0]));
  const unassignedItemIds: string[] = [];

  for (const item of items) {
    const sharers = item.assignedTo.filter((id) => subtotals.has(id));
    if (sharers.length === 0) {
      unassignedItemIds.push(item.id);
      continue;
    }
    const shares = allocate(item.cents, sharers.map(() => 1));
    sharers.forEach((id, k) => subtotals.set(id, (subtotals.get(id) ?? 0) + shares[k]));
  }

  const weights = people.map((p) => subtotals.get(p.id) ?? 0);
  const subtotalCents = weights.reduce((a, b) => a + b, 0);
  const taxCents = Math.round((subtotalCents * settings.taxPercent) / 100);
  const tipCents = Math.round((subtotalCents * settings.tipPercent) / 100);
  const totalCents = subtotalCents + taxCents + tipCents;

  // Tax and tip are shared in proportion to what each person ordered.
  const taxShares = allocate(taxCents, weights);
  const tipShares = allocate(tipCents, weights);

  const breakdown: PersonBreakdown[] = people.map((p, i) => {
    const subtotal = weights[i];
    const tax = taxShares[i];
    const tip = tipShares[i];
    return {
      id: p.id,
      name: p.name,
      subtotalCents: subtotal,
      taxCents: tax,
      tipCents: tip,
      totalCents: subtotal + tax + tip,
    };
  });

  return { subtotalCents, taxCents, tipCents, totalCents, people: breakdown, unassignedItemIds };
}
