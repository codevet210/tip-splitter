import { useMemo } from "react";
import {
  calculateBill,
  type BillResult,
  type BillSettings,
  type Item,
  type Person,
} from "../lib/bill";
import { formatCents } from "../lib/format";
import { personColor } from "../lib/color";
import { billToCsv } from "../lib/csv";
import { Avatar } from "./Avatar";

function downloadCsv(result: BillResult) {
  // The BOM makes Excel read non-English names correctly.
  const blob = new Blob(["﻿", billToCsv(result)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().slice(0, 10);
  const a = document.createElement("a");
  a.href = url;
  a.download = `bill-split-${date}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

interface Props {
  people: Person[];
  items: Item[];
  settings: BillSettings;
}

export function Summary({ people, items, settings }: Props) {
  const result = useMemo(
    () => calculateBill(people, items, settings),
    [people, items, settings],
  );

  const unassignedNames = result.unassignedItemIds
    .map((id) => items.find((i) => i.id === id)?.name)
    .filter(Boolean);

  const hasTotal = result.totalCents > 0;

  return (
    <section className="panel summary">
      <div className="hero">
        <span className="hero-label">Bill total</span>
        <strong className="hero-total">{formatCents(result.totalCents)}</strong>
        <span className="hero-sub">
          {formatCents(result.subtotalCents)} items · {formatCents(result.taxCents)} tax ·{" "}
          {formatCents(result.tipCents)} tip
        </span>
      </div>

      {hasTotal && (
        <div className="split-bar" role="img" aria-label="Share of the bill per person">
          {result.people.map((p) =>
            p.totalCents > 0 ? (
              <span
                key={p.id}
                className="split-seg"
                style={{
                  flexGrow: p.totalCents,
                  background: personColor(people.findIndex((x) => x.id === p.id)),
                }}
                title={`${p.name}: ${formatCents(p.totalCents)}`}
              />
            ) : null,
          )}
        </div>
      )}

      <ul className="person-cards">
        {result.people.map((p) => {
          const index = people.findIndex((x) => x.id === p.id);
          return (
            <li key={p.id} className="person-card">
              <Avatar name={p.name} index={index} />
              <div className="person-info">
                <div className="person-name">{p.name}</div>
                <div className="person-breakdown">
                  {formatCents(p.subtotalCents)} items · {formatCents(p.taxCents)} tax ·{" "}
                  {formatCents(p.tipCents)} tip
                </div>
              </div>
              <div className="person-total">{formatCents(p.totalCents)}</div>
            </li>
          );
        })}
      </ul>

      {people.length === 0 && <p className="muted">Add people to see the split.</p>}

      {unassignedNames.length > 0 && (
        <p className="warn">Not included yet: {unassignedNames.join(", ")}</p>
      )}

      <div className="export-row">
        <button
          type="button"
          className="btn-export"
          onClick={() => downloadCsv(result)}
          disabled={people.length === 0}
        >
          Export CSV
        </button>
      </div>
    </section>
  );
}
