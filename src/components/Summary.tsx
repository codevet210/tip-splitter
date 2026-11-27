import { useMemo } from "react";
import { calculateBill, type BillResult, type BillSettings, type Item, type Person } from "../lib/bill";
import { formatCents } from "../lib/format";

interface Props {
  people: Person[];
  items: Item[];
  settings: BillSettings;
}

export function Summary({ people, items, settings }: Props) {
  const result: BillResult = useMemo(
    () => calculateBill(people, items, settings),
    [people, items, settings],
  );

  const unassignedNames = result.unassignedItemIds
    .map((id) => items.find((i) => i.id === id)?.name)
    .filter(Boolean);

  return (
    <section className="panel summary">
      <h2>Who pays what</h2>

      <table>
        <thead>
          <tr>
            <th scope="col">Person</th>
            <th scope="col" className="num">Items</th>
            <th scope="col" className="num">Tax</th>
            <th scope="col" className="num">Tip</th>
            <th scope="col" className="num">Total</th>
          </tr>
        </thead>
        <tbody>
          {result.people.map((p) => (
            <tr key={p.id}>
              <th scope="row">{p.name}</th>
              <td className="num">{formatCents(p.subtotalCents)}</td>
              <td className="num">{formatCents(p.taxCents)}</td>
              <td className="num">{formatCents(p.tipCents)}</td>
              <td className="num strong">{formatCents(p.totalCents)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row">Bill total</th>
            <td className="num">{formatCents(result.subtotalCents)}</td>
            <td className="num">{formatCents(result.taxCents)}</td>
            <td className="num">{formatCents(result.tipCents)}</td>
            <td className="num strong">{formatCents(result.totalCents)}</td>
          </tr>
        </tfoot>
      </table>

      {unassignedNames.length > 0 && (
        <p className="warn">
          Not included yet: {unassignedNames.join(", ")}
        </p>
      )}
    </section>
  );
}
