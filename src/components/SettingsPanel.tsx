import type { BillSettings } from "../lib/bill";

interface Props {
  settings: BillSettings;
  onChange: (patch: Partial<BillSettings>) => void;
}

const TIP_PRESETS = [10, 15, 18, 20];

function parsePercent(raw: string): number | null {
  if (raw.trim() === "") return 0;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 && n <= 100 ? n : null;
}

export function SettingsPanel({ settings, onChange }: Props) {
  return (
    <section className="panel">
      <h2>Tax and tip</h2>

      <label className="field">
        <span>Sales tax %</span>
        <input
          type="number"
          min={0}
          max={100}
          step={0.01}
          value={settings.taxPercent}
          onChange={(e) => {
            const v = parsePercent(e.target.value);
            if (v !== null) onChange({ taxPercent: v });
          }}
        />
      </label>

      <div className="field">
        <span>Tip %</span>
        <div className="presets" role="group" aria-label="Tip presets">
          {TIP_PRESETS.map((t) => (
            <button
              key={t}
              type="button"
              className={settings.tipPercent === t ? "active" : ""}
              aria-pressed={settings.tipPercent === t}
              onClick={() => onChange({ tipPercent: t })}
            >
              {t}%
            </button>
          ))}
        </div>
        <div className="slider-row">
          <input
            type="range"
            min={0}
            max={40}
            step={0.5}
            value={settings.tipPercent}
            aria-label="Tip percent"
            onChange={(e) => onChange({ tipPercent: Number(e.target.value) })}
          />
          <output>{settings.tipPercent}%</output>
        </div>
      </div>
    </section>
  );
}
