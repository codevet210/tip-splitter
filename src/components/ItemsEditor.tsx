import { useState, type CSSProperties, type FormEvent } from "react";
import { parseDollarsToCents, type Item, type Person } from "../lib/bill";
import { formatCents } from "../lib/format";
import { personColor } from "../lib/color";

interface Props {
  people: Person[];
  items: Item[];
  onAdd: (name: string, cents: number) => void;
  onUpdate: (id: string, patch: Partial<Omit<Item, "id">>) => void;
  onRemove: (id: string) => void;
  onToggleAssignment: (itemId: string, personId: string) => void;
}

export function ItemsEditor({
  people,
  items,
  onAdd,
  onUpdate,
  onRemove,
  onToggleAssignment,
}: Props) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const cents = parseDollarsToCents(price);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || cents === null) return;
    onAdd(name.trim(), cents);
    setName("");
    setPrice("");
  }

  return (
    <section className="panel">
      <h2>Items</h2>

      {items.length === 0 && (
        <div className="empty">
          <div className="empty-icon" aria-hidden="true">🍕</div>
          <p>No items yet.</p>
          <p className="muted small">Add what you ordered, then tap the people who shared each one.</p>
        </div>
      )}

      <ul className="items">
        {items.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            people={people}
            onUpdate={onUpdate}
            onRemove={onRemove}
            onToggleAssignment={onToggleAssignment}
          />
        ))}
      </ul>

      <form className="add-item" onSubmit={submit}>
        <input
          type="text"
          placeholder="Item (e.g. Pasta)"
          value={name}
          maxLength={40}
          onChange={(e) => setName(e.target.value)}
          aria-label="Item name"
        />
        <input
          type="text"
          inputMode="decimal"
          placeholder="$0.00"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          aria-label="Item price"
          aria-invalid={price !== "" && cents === null}
        />
        <button type="submit" disabled={!name.trim() || cents === null}>
          Add item
        </button>
      </form>
    </section>
  );
}

interface RowProps {
  item: Item;
  people: Person[];
  onUpdate: (id: string, patch: Partial<Omit<Item, "id">>) => void;
  onRemove: (id: string) => void;
  onToggleAssignment: (itemId: string, personId: string) => void;
}

function ItemRow({ item, people, onUpdate, onRemove, onToggleAssignment }: RowProps) {
  // Keep the price as typed while editing; commit valid values to state.
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? (item.cents / 100).toFixed(2);
  const unassigned = item.assignedTo.length === 0;

  return (
    <li className={`item ${unassigned ? "item-unassigned" : ""}`}>
      <div className="item-head">
        <input
          type="text"
          className="item-name"
          value={item.name}
          maxLength={40}
          aria-label="Item name"
          onChange={(e) => onUpdate(item.id, { name: e.target.value })}
        />
        <input
          type="text"
          inputMode="decimal"
          className="item-price"
          value={shown}
          aria-label={`${item.name} price`}
          onChange={(e) => {
            setDraft(e.target.value);
            const parsed = parseDollarsToCents(e.target.value);
            if (parsed !== null) onUpdate(item.id, { cents: parsed });
          }}
          onBlur={() => setDraft(null)}
        />
        <button
          type="button"
          className="icon-btn"
          aria-label={`Delete ${item.name}`}
          onClick={() => onRemove(item.id)}
        >
          ×
        </button>
      </div>

      <div className="sharers" role="group" aria-label={`Who shared ${item.name}`}>
        {people.map((p, i) => {
          const on = item.assignedTo.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              className={`sharer ${on ? "on" : ""}`}
              style={{ "--c": personColor(i) } as CSSProperties}
              aria-pressed={on}
              onClick={() => onToggleAssignment(item.id, p.id)}
            >
              <span className="sharer-dot" aria-hidden="true" />
              {p.name}
            </button>
          );
        })}
      </div>

      {unassigned ? (
        <p className="warn">Nobody is assigned, so this item is left out.</p>
      ) : (
        <p className="muted small">
          {formatCents(item.cents / item.assignedTo.length)} each
        </p>
      )}
    </li>
  );
}
