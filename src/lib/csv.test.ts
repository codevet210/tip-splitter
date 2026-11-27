import { describe, expect, it } from "vitest";
import type { BillResult } from "./bill";
import { billToCsv, centsToDecimal, escapeCsvField } from "./csv";

describe("centsToDecimal", () => {
  it("formats cents as plain decimals", () => {
    expect(centsToDecimal(0)).toBe("0.00");
    expect(centsToDecimal(5)).toBe("0.05");
    expect(centsToDecimal(1234)).toBe("12.34");
    expect(centsToDecimal(-250)).toBe("-2.50");
  });
});

describe("escapeCsvField", () => {
  it("leaves plain text alone", () => {
    expect(escapeCsvField("Alex")).toBe("Alex");
  });

  it("quotes fields with commas, quotes or newlines", () => {
    expect(escapeCsvField("Kim, Lee")).toBe('"Kim, Lee"');
    expect(escapeCsvField('Say "hi"')).toBe('"Say ""hi"""');
    expect(escapeCsvField("a\nb")).toBe('"a\nb"');
  });

  it("neutralises spreadsheet formulas", () => {
    expect(escapeCsvField("=SUM(A1)")).toBe("'=SUM(A1)");
    expect(escapeCsvField("+1")).toBe("'+1");
    expect(escapeCsvField("-x")).toBe("'-x");
    expect(escapeCsvField("@cmd")).toBe("'@cmd");
  });
});

describe("billToCsv", () => {
  const result: BillResult = {
    subtotalCents: 4000,
    taxCents: 400,
    tipCents: 800,
    totalCents: 5200,
    unassignedItemIds: [],
    people: [
      { id: "a", name: "Alice, A.", subtotalCents: 3000, taxCents: 300, tipCents: 600, totalCents: 3900 },
      { id: "b", name: "Bob", subtotalCents: 1000, taxCents: 100, tipCents: 200, totalCents: 1300 },
    ],
  };

  it("writes a header, one row per person, and a totals row", () => {
    expect(billToCsv(result)).toBe(
      [
        "Person,Items,Tax,Tip,Total",
        '"Alice, A.",30.00,3.00,6.00,39.00',
        "Bob,10.00,1.00,2.00,13.00",
        "Bill total,40.00,4.00,8.00,52.00",
        "",
      ].join("\r\n"),
    );
  });
});
