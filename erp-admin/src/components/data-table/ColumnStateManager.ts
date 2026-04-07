const KEY_PREFIX = 'ag-grid-state-';

export function saveColumnState(tableId: string, state: unknown): void {
  try {
    localStorage.setItem(`${KEY_PREFIX}${tableId}`, JSON.stringify(state));
  } catch {
    // localStorage full or unavailable — silently ignore
  }
}

export function loadColumnState(tableId: string): unknown | null {
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}${tableId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearColumnState(tableId: string): void {
  localStorage.removeItem(`${KEY_PREFIX}${tableId}`);
}
