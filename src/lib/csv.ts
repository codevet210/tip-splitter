import type { BillResult } from "./bill";

/** Format integer cents as a plain decimal for spreadsheets, e.g. 1234 -> "12.34". */
export function centsToDecimal(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, "0")}`;
}

/**
 * Quote a CSV field when needed. Text that spreadsheets would read as a
 * formula (starting with = + - @ or a tab/CR) gets a leading apostrophe so it
 * is shown as plain text instead of being executed.
 */
export function escapeCsvField(value: string): string {
  let v = value;
  if (/^[=+\-@\t\r]/.test(v)) v = `'${v}`;
  if (/[",\n\r]/.test(v)) {
    return `"${v.replace(/"/g, '""')}"`;
  }
  return v;
}

export function billToCsv(result: BillResult): string {
  const header = ["Person", "Items", "Tax", "Tip", "Total"];
  const rows = result.people.map((p) => [
    escapeCsvField(p.name),
    centsToDecimal(p.subtotalCents),
    centsToDecimal(p.taxCents),
    centsToDecimal(p.tipCents),
    centsToDecimal(p.totalCents),
  ]);
  const totals = [
    "Bill total",
    centsToDecimal(result.subtotalCents),
    centsToDecimal(result.taxCents),
    centsToDecimal(result.tipCents),
    centsToDecimal(result.totalCents),
  ];
  return [header, ...rows, totals].map((r) => r.join(",")).join("\r\n") + "\r\n";
}
