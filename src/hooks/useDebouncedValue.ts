import { useState, useEffect } from "react";

/**
 * Returns a debounced copy of any value that only updates after `delay` ms of silence.
 * When `immediateOnEmpty` is true (default), clearing the value (empty string / falsy)
 * updates immediately without delay so clearing filters/search is instant.
 */
export function useDebouncedValue<T>(value: T, delay = 250, immediateOnEmpty = true): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    if (immediateOnEmpty && (value === "" || value === null || value === undefined)) {
      setDebounced(value);
      return;
    }

    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delay);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delay, immediateOnEmpty]);

  return debounced;
}
