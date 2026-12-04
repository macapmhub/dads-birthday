// Shuffle queue: pure logic, no side effects beyond Math.random (Req 2.4-2.7, 2.10)

export interface ShuffleQueue {
  /** Song ids, this cycle's order. */
  order: string[];
  /** Position in `order` of the next song to play. */
  index: number;
}

function fisherYates(ids: readonly string[]): string[] {
  const a = [...ids];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Builds a new shuffled queue (Fisher-Yates) containing every id exactly once.
 * If `avoidFirstId` is given and there is more than one id, re-shuffles until
 * the first item differs from it. With a single id, that id is returned
 * (repeating the song is required).
 */
export function createShuffledQueue(ids: string[], avoidFirstId?: string): ShuffleQueue {
  let order = fisherYates(ids);
  if (avoidFirstId !== undefined && order.length > 1) {
    while (order[0] === avoidFirstId) {
      order = fisherYates(ids);
    }
  }
  return { order, index: 0 };
}

/**
 * Returns the next song id and the advanced queue. When the queue is
 * exhausted, a fresh queue is generated from `allIds`, avoiding the song that
 * just finished as the first item.
 */
export function nextInQueue(
  queue: ShuffleQueue,
  allIds: string[],
): { id: string; queue: ShuffleQueue } {
  let current = queue;
  if (current.index >= current.order.length) {
    const last = current.order[current.order.length - 1];
    current = createShuffledQueue(allIds, last);
  }
  const id = current.order[current.index];
  return { id, queue: { order: current.order, index: current.index + 1 } };
}
