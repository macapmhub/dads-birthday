import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { rotationForId } from "./rotation";

describe("rotationForId", () => {
  // Feature: birthday-photo-blog, Property 9: Card rotation is deterministic, non-zero, and within range
  it("is deterministic, non-zero, and within [-4, 4]", () => {
    // **Validates: Requirements 6.9, 6.10**
    fc.assert(
      fc.property(fc.string(), (id) => {
        const r = rotationForId(id);
        expect(r).toBe(rotationForId(id));
        expect(r).not.toBe(0);
        expect(r).toBeGreaterThanOrEqual(-4);
        expect(r).toBeLessThanOrEqual(4);
      }),
      { numRuns: 100 },
    );
  });
});
