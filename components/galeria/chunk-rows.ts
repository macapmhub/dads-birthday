/**
 * Groups items into rows following the repeating pattern 3, 2, 3, 2, …
 * The final row keeps whatever items remain (it may be shorter).
 * Order is preserved; no items are added, removed, or duplicated.
 */
const ROW_PATTERN = [3, 2] as const;

export function chunkIntoRows<T>(items: readonly T[]): T[][] {
  const rows: T[][] = [];
  let index = 0;
  let rowNumber = 0;

  while (index < items.length) {
    const size = ROW_PATTERN[rowNumber % ROW_PATTERN.length];
    rows.push(items.slice(index, index + size));
    index += size;
    rowNumber += 1;
  }

  return rows;
}
