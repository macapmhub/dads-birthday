// Sorts Recuerdos by `orden` ascending, then `fecha` ascending (Req 6.2).
// Missing values are equal to each other and sort after present values, which
// keeps the comparator a consistent total preorder. Sorting is stable.

export interface SortableRecuerdo {
  orden?: number | null;
  fecha?: string | null;
}

function compareOptional<T extends number | string>(
  a: T | null | undefined,
  b: T | null | undefined,
): number {
  const aMissing = a === undefined || a === null || a === "";
  const bMissing = b === undefined || b === null || b === "";
  if (aMissing && bMissing) return 0;
  if (aMissing) return 1;
  if (bMissing) return -1;
  return a < b ? -1 : a > b ? 1 : 0;
}

export function compareRecuerdos(
  a: SortableRecuerdo,
  b: SortableRecuerdo,
): number {
  return compareOptional(a.orden, b.orden) || compareOptional(a.fecha, b.fecha);
}

/** Returns a new sorted array; the input is not mutated. */
export function sortRecuerdos<T extends SortableRecuerdo>(items: readonly T[]): T[] {
  return [...items].sort(compareRecuerdos);
}
