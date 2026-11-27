import { useCallback } from "react";
import { ItemsEditor } from "./components/ItemsEditor";
import { PeopleEditor } from "./components/PeopleEditor";
import { SettingsPanel } from "./components/SettingsPanel";
import { Summary } from "./components/Summary";
import type { BillSettings, Item, Person } from "./lib/bill";
import { usePersistedState } from "./lib/usePersistedState";

const STORAGE_KEY = "tip-splitter:v2";
const MAX_PEOPLE = 20;

interface AppState {
  people: Person[];
  items: Item[];
  settings: BillSettings;
}

const newId = () => crypto.randomUUID();

const DEFAULT_STATE: AppState = {
  people: [
    { id: newId(), name: "Alex" },
    { id: newId(), name: "Sam" },
  ],
  items: [],
  settings: { taxPercent: 8, tipPercent: 18 },
};

function isAppState(v: unknown): v is AppState {
  if (typeof v !== "object" || v === null) return false;
  const s = v as Partial<AppState>;
  return Array.isArray(s.people) && Array.isArray(s.items) && typeof s.settings === "object" && s.settings !== null;
}

export default function App() {
  const [state, setState] = usePersistedState(STORAGE_KEY, DEFAULT_STATE, isAppState);
  const { people, items, settings } = state;

  const addPerson = useCallback(
    (name: string) =>
      setState((s) =>
        s.people.length >= MAX_PEOPLE ? s : { ...s, people: [...s.people, { id: newId(), name }] },
      ),
    [setState],
  );

  const removePerson = useCallback(
    (id: string) =>
      setState((s) => {
        if (s.people.length <= 1) return s;
        return {
          ...s,
          people: s.people.filter((p) => p.id !== id),
          // Drop the removed person from every item they shared.
          items: s.items.map((i) => ({ ...i, assignedTo: i.assignedTo.filter((pid) => pid !== id) })),
        };
      }),
    [setState],
  );

  const addItem = useCallback(
    (name: string, cents: number) =>
      setState((s) => ({
        ...s,
        // New items are shared by everyone by default.
        items: [...s.items, { id: newId(), name, cents, assignedTo: s.people.map((p) => p.id) }],
      })),
    [setState],
  );

  const updateItem = useCallback(
    (id: string, patch: Partial<Omit<Item, "id">>) =>
      setState((s) => ({ ...s, items: s.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })),
    [setState],
  );

  const removeItem = useCallback(
    (id: string) => setState((s) => ({ ...s, items: s.items.filter((i) => i.id !== id) })),
    [setState],
  );

  const toggleAssignment = useCallback(
    (itemId: string, personId: string) =>
      setState((s) => ({
        ...s,
        items: s.items.map((i) => {
          if (i.id !== itemId) return i;
          const has = i.assignedTo.includes(personId);
          return {
            ...i,
            assignedTo: has ? i.assignedTo.filter((p) => p !== personId) : [...i.assignedTo, personId],
          };
        }),
      })),
    [setState],
  );

  const changeSettings = useCallback(
    (patch: Partial<BillSettings>) => setState((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
    [setState],
  );

  const reset = () => {
    if (window.confirm("Clear all people and items?")) setState(DEFAULT_STATE);
  };

  return (
    <div className="page">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">🧾</span>
          <div>
            <h1>Bill Splitter</h1>
            <p className="tagline">Split the check, not the friendship.</p>
          </div>
        </div>
        <button type="button" className="btn-ghost" onClick={reset}>
          Start over
        </button>
      </header>

      <div className="layout">
        <div className="column">
          <PeopleEditor
            people={people}
            maxPeople={MAX_PEOPLE}
            onAdd={addPerson}
            onRemove={removePerson}
          />
          <SettingsPanel settings={settings} onChange={changeSettings} />
        </div>

        <div className="column">
          <ItemsEditor
            people={people}
            items={items}
            onAdd={addItem}
            onUpdate={updateItem}
            onRemove={removeItem}
            onToggleAssignment={toggleAssignment}
          />
          <Summary people={people} items={items} settings={settings} />
        </div>
      </div>
    </div>
  );
}
