import { computeSplit, formatCents, validateSplitInput, type SplitResult } from "./calc";
import "./style.css";

const MAX_PEOPLE = 100;

function must<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
}

const billInput = must<HTMLInputElement>("bill");
const tipSlider = must<HTMLInputElement>("tip");
const tipLabel = must<HTMLOutputElement>("tip-label");
const peopleInput = must<HTMLInputElement>("people");
const peopleMinus = must<HTMLButtonElement>("people-minus");
const peoplePlus = must<HTMLButtonElement>("people-plus");
const errorEl = must<HTMLParagraphElement>("error");
const outTip = must<HTMLElement>("out-tip");
const outTotal = must<HTMLElement>("out-total");
const outEach = must<HTMLElement>("out-each");
const sharesList = must<HTMLUListElement>("shares");
const presetButtons = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-tip]"));

function readTip(): number {
  return Number(tipSlider.value);
}

function setTip(value: number): void {
  tipSlider.value = String(value);
  tipLabel.textContent = `${Number(value)}%`;
  presetButtons.forEach((btn) => {
    const active = Number(btn.dataset.tip) === value;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });
}

function render(result: SplitResult): void {
  outTip.textContent = formatCents(result.tipCents);
  outTotal.textContent = formatCents(result.totalCents);
  outEach.textContent = formatCents(result.sharesCents[0] ?? 0);

  // Only show the per-person breakdown if the shares are not all equal.
  const allEqual = result.sharesCents.every((c) => c === result.sharesCents[0]);
  sharesList.replaceChildren();
  if (!allEqual) {
    result.sharesCents.forEach((cents, i) => {
      const li = document.createElement("li");
      li.textContent = `Person ${i + 1}: ${formatCents(cents)}`;
      sharesList.append(li);
    });
  }
}

function showError(message: string | null): void {
  errorEl.textContent = message ?? "";
  errorEl.hidden = message === null;
}

function update(): void {
  const bill = billInput.value === "" ? NaN : Number(billInput.value);
  const people = Number(peopleInput.value);
  const tipPercent = readTip();

  const error = validateSplitInput({ bill, tipPercent, people });
  if (error) {
    showError(error);
    return;
  }
  showError(null);
  render(computeSplit({ bill, tipPercent, people }));
}

function setPeople(n: number): void {
  peopleInput.value = String(Math.min(MAX_PEOPLE, Math.max(1, n)));
  update();
}

billInput.addEventListener("input", update);
peopleInput.addEventListener("input", update);
tipSlider.addEventListener("input", () => {
  setTip(readTip());
  update();
});
presetButtons.forEach((btn) =>
  btn.addEventListener("click", () => {
    setTip(Number(btn.dataset.tip));
    update();
  }),
);
peopleMinus.addEventListener("click", () => setPeople(Number(peopleInput.value) - 1));
peoplePlus.addEventListener("click", () => setPeople(Number(peopleInput.value) + 1));

setTip(readTip());
update();
