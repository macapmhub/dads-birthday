import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { chunkIntoRows } from "./chunk-rows";

/**
 * Property 7: Gallery row-chunking preserves all items and follows the 3,2,3,2… pattern
 * **Validates: Requirements 6.1, 6.3, 6.5, 6.6, 6.13**
 */
describe("chunkIntoRows", () => {
  it("Property 7: preserves items/order and follows the 3,2,3,2 pattern", () => {
    fc.assert(
      fc.property(fc.array(fc.integer(), { maxLength: 200 }), (items) => {
        const rows = chunkIntoRows(items);

        // Concatenation equals input (order preserved, none added/removed/duplicated)
        expect(rows.flat()).toEqual(items);

        rows.forEach((row, i) => {
          const expected = i % 2 === 0 ? 3 : 2;
          expect(row.length).toBeGreaterThan(0);
          if (i < rows.length - 1) {
            expect(row.length).toBe(expected);
          } else {
            expect(row.length).toBeLessThanOrEqual(expected);
          }
        });
      }),
      { numRuns: 100 },
    );
  });

  it("returns no rows for an empty list", () => {
    expect(chunkIntoRows([])).toEqual([]);
  });
});
