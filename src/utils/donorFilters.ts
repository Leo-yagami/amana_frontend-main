/**
 * Donor filter and search stability utilities.
 */

/**
 * Returns strictly boolean true if any filters (search text or donor type pills) are active.
 * Guarantees a boolean type so downstream animation effects are not re-triggered with string values.
 */
export function hasActiveDonorFilters(
  searchQuery: string | null | undefined,
  activeTypes: string[] = []
): boolean {
  const hasSearch = Boolean(searchQuery && searchQuery.trim().length > 0);
  const hasTypes = Array.isArray(activeTypes) && activeTypes.length > 0;
  return hasSearch || hasTypes;
}

/**
 * Checks if a donor matches a search query string across name, email, or phone.
 */
export function matchDonorSearch(
  donor: { name?: string; email?: string; phone?: string; donorType?: string },
  searchQuery: string
): boolean {
  const q = searchQuery.trim().toLowerCase();
  if (!q) return true;

  const nameMatch = (donor.name || "").toLowerCase().includes(q);
  const emailMatch = (donor.email || "").toLowerCase().includes(q);
  const phoneMatch = (donor.phone || "").toLowerCase().includes(q);

  return nameMatch || emailMatch || phoneMatch;
}

export interface DebouncedAction<T> {
  (arg: T): void;
  cancel: () => void;
  flush: () => void;
}

/**
 * Creates a debounced version of a function with cancel and flush support.
 */
export function createDebouncedAction<T>(
  fn: (arg: T) => void,
  delayMs = 250
): DebouncedAction<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastArg: T | undefined;
  let hasPending = false;

  const debounced = ((arg: T) => {
    lastArg = arg;
    hasPending = true;
    if (timer !== null) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = null;
      hasPending = false;
      fn(arg);
    }, delayMs);
  }) as DebouncedAction<T>;

  debounced.cancel = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    hasPending = false;
  };

  debounced.flush = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (hasPending && lastArg !== undefined) {
      hasPending = false;
      fn(lastArg);
    }
  };

  return debounced;
}
