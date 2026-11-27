import { useEffect, useState } from "react";

/**
 * useState that saves to localStorage. Storage can be unavailable (private
 * mode, blocked cookies), so every read and write is guarded and the app
 * falls back to in-memory state.
 */
export function usePersistedState<T>(
  key: string,
  initial: T,
  isValid: (value: unknown) => value is T,
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isValid(parsed)) return parsed;
      }
    } catch {
      // Corrupt JSON or storage blocked: use the default.
    }
    return initial;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Storage full or blocked: keep working without saving.
    }
  }, [key, state]);

  return [state, setState];
}
