import { initials, personColor } from "../lib/color";

interface Props {
  name: string;
  index: number;
  size?: "sm" | "md";
}

export function Avatar({ name, index, size = "md" }: Props) {
  return (
    <span
      className={`avatar avatar-${size}`}
      style={{ background: personColor(index) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
