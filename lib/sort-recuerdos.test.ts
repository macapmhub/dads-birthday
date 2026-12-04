import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { sortRecuerdos, compareRecuerdos } from "./sort-recuerdos";

// Feature: birthday-photo-blog, Property 8: Recuerdo ordering is non-decreasing by orden then fecha
// **Validates: Requirements 6.2**
describe("sortRecuerdos", () => {
  const item = fc.record({
    id: fc.uuid(),
    orden: fc.option(fc.integer({ min: -50, max: 50 }), { nil: undefined }),
    fecha: fc.option(
      fc
        .date({ min: new Date("2000-01-01"), max: new Date("2030-01-01"), noInvalidDate: true })
        .map((d) => d.toISOString().slice(0, 10)),
      { nil: undefined },
    ),
  });

  it("Property 8: output is non-decreasing by orden then fecha and a permutation of the input", () => {
    fc.assert(
      fc.property(fc.array(item, { maxLength: 40 }), (items) => {
        const input = [...items];
        const sorted = sortRecuerdos(items);

        expect(items).toEqual(input); // input not mutated
        expect(sorted.map((s) => s.id).sort()).toEqual(items.map((s) => s.id).sort());
        for (let i = 1; i < sorted.length; i++) {
          expect(compareRecuerdos(sorted[i - 1], sorted[i])).toBeLessThanOrEqual(0);
        }
      }),
      { numRuns: 100 },
    );
  });

  it("orders by orden, then fecha, with missing values last", () => {
    const sorted = sortRecuerdos([
      { orden: 2, fecha: "2020-01-01" },
      { orden: 1, fecha: "2021-01-01" },
      { orden: 1, fecha: "2019-01-01" },
      { fecha: "2018-01-01" },
    ]);
    expect(sorted.map((s) => s.fecha)).toEqual([
      "2019-01-01",
      "2021-01-01",
      "2020-01-01",
      "2018-01-01",
    ]);
  });
});
