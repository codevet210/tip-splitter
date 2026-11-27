import { useState, type FormEvent } from "react";
import type { Person } from "../lib/bill";
import { Avatar } from "./Avatar";

interface Props {
  people: Person[];
  maxPeople: number;
  onAdd: (name: string) => void;
  onRemove: (id: string) => void;
}

export function PeopleEditor({ people, maxPeople, onAdd, onRemove }: Props) {
  const [name, setName] = useState("");
  const full = people.length >= maxPeople;

  function submit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || full) return;
    onAdd(trimmed);
    setName("");
  }

  return (
    <section className="panel">
      <div className="panel-head">
        <h2>People</h2>
        <span className="count">{people.length}</span>
      </div>

      <ul className="chips">
        {people.map((p, i) => (
          <li key={p.id} className="chip">
            <Avatar name={p.name} index={i} size="sm" />
            <span className="chip-name">{p.name}</span>
            <button
              type="button"
              className="icon-btn"
              aria-label={`Remove ${p.name}`}
              onClick={() => onRemove(p.id)}
              disabled={people.length <= 1}
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      <form className="inline-form" onSubmit={submit}>
        <input
          type="text"
          placeholder={full ? `Limit of ${maxPeople} reached` : "Who's at the table?"}
          value={name}
          maxLength={30}
          disabled={full}
          onChange={(e) => setName(e.target.value)}
          aria-label="Person name"
        />
        <button type="submit" className="btn-primary" disabled={full || !name.trim()}>
          Add
        </button>
      </form>
    </section>
  );
}
