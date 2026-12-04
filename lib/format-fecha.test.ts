import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { formatFecha, MESES } from "./format-fecha";

describe("formatFecha", () => {
  it("formats a known date", () => {
    expect(formatFecha("2026-12-03")).toBe("3 de diciembre de 2026");
  });

  // Feature: birthday-photo-blog, Property 12: Spanish long-date formatting round-trips known dates correctly
  // **Validates: Requirements 7.8**
  it("Property 12: formats any valid ISO date as 'D de MES de AAAA'", () => {
    fc.assert(
      fc.property(
        fc.date({ min: new Date("1900-01-01T00:00:00Z"), max: new Date("2100-12-31T00:00:00Z"), noInvalidDate: true }),
        (d) => {
          const y = d.getUTCFullYear();
          const m = d.getUTCMonth() + 1;
          const day = d.getUTCDate();
          const iso = `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const out = formatFecha(iso);
          expect(out).toMatch(/^\d{1,2} de [a-záéíóú]+ de \d{4}$/);
          expect(out).toBe(`${day} de ${MESES[m - 1]} de ${y}`);
        },
      ),
      { numRuns: 200 },
    );
  });
});
