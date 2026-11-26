/**
 * Pure bill-splitting logic. No DOM access, so it is easy to test.
 *
 * All money is handled in integer cents to avoid floating-point drift.
 */

export interface SplitInput {
  /** Bill before tip, in dollars (e.g. 84.5). */
  bill: number;
  /** Tip as a percentage (e.g. 18 for 18%). */
  tipPercent: number;
  /** Number of people sharing the bill. Must be a whole number >= 1. */
  people: number;
}

export interface SplitResult {
  billCents: number;
  tipCents: number;
  totalCents: number;
  /** One entry per person. Sums to totalCents exactly. */
  sharesCents: number[];
}

export function validateSplitInput({ bill, tipPercent, people }: SplitInput): string | null {
  if (!Number.isFinite(bill) || bill < 0) return "Bill must be a number of 0 or more.";
  if (!Number.isFinite(tipPercent) || tipPercent < 0) return "Tip must be a number of 0 or more.";
  if (tipPercent > 100) return "Tip cannot be more than 100%.";
  if (!Number.isInteger(people) || people < 1) return "People must be a whole number of at least 1.";
  if (people > 100) return "People cannot be more than 100.";
  return null;
}

export function computeSplit(input: SplitInput): SplitResult {
  const error = validateSplitInput(input);
  if (error) throw new RangeError(error);

  const billCents = Math.round(input.bill * 100);
  const tipCents = Math.round((billCents * input.tipPercent) / 100);
  const totalCents = billCents + tipCents;

  // Split evenly, then hand out the leftover cents one at a time so the
  // shares always add up to exactly the total.
  const base = Math.floor(totalCents / input.people);
  const remainder = totalCents - base * input.people;
  const sharesCents = Array.from({ length: input.people }, (_, i) =>
    i < remainder ? base + 1 : base,
  );

  return { billCents, tipCents, totalCents, sharesCents };
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatCents(cents: number): string {
  return money.format(cents / 100);
}
