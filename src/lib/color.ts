/**
 * A stable, well-spread color for the person at `index`. The golden angle
 * keeps neighbouring people visually distinct even with many people.
 */
export function personColor(index: number): string {
  const hue = Math.round((index * 137.508) % 360);
  return `hsl(${hue} 70% 52%)`;
}

/** Up to two initials from a name, e.g. "Alex Kim" -> "AK". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const second = parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "";
  return (first + second).toUpperCase();
}
