import { describe, test, expect } from "vitest";
import fc from "fast-check";
import { createShuffledQueue, nextInQueue } from "./shuffle";

// Feature: birthday-photo-blog, Property 2: Shuffled queue is a complete, non-repeating permutation
describe("createShuffledQueue", () => {
  test("produces a full, non-adjacent-repeating permutation", () => {
    // **Validates: Requirements 2.4, 2.5, 2.7, 2.10**
    fc.assert(
      fc.property(
        fc.uniqueArray(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 50 }),
        (ids) => {
          const { order, index } = createShuffledQueue(ids);
          expect(index).toBe(0);
          expect(order).toHaveLength(ids.length);
          expect(new Set(order).size).toBe(ids.length);
          expect([...order].sort()).toEqual([...ids].sort());
          if (ids.length > 1) {
            for (let i = 0; i < order.length - 1; i++) {
              expect(order[i + 1]).not.toBe(order[i]);
            }
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});

// Feature: birthday-photo-blog, Property 3: Queue regeneration may repeat only across a cycle boundary
describe("queue regeneration", () => {
  test("regenerated queue is a full permutation; single id repeats avoidFirstId", () => {
    // **Validates: Requirements 2.6, 2.7**
    fc.assert(
      fc.property(
        fc.uniqueArray(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 50 }),
        (ids) => {
          const first = createShuffledQueue(ids);
          const last = first.order[first.order.length - 1];
          const next = createShuffledQueue(ids, last);
          expect(next.order).toHaveLength(ids.length);
          expect([...next.order].sort()).toEqual([...ids].sort());
          if (ids.length === 1) expect(next.order[0]).toBe(last);

          // Through nextInQueue: exhaust the queue, then cross the cycle boundary.
          let q = first;
          for (let i = 0; i < ids.length; i++) q = nextInQueue(q, ids).queue;
          const res = nextInQueue(q, ids);
          expect(ids).toContain(res.id);
          expect(res.queue.index).toBe(1);
          expect([...res.queue.order].sort()).toEqual([...ids].sort());
          if (ids.length === 1) expect(res.id).toBe(last);
        },
      ),
      { numRuns: 100 },
    );
  });
});
