// Deterministic, pure: same id -> same rotation across renders (Req 6.9, 6.10)

const ROTATIONS = [-4, -3, -2, -1, 1, 2, 3, 4] as const;

/** 32-bit FNV-1a hash of a string (UTF-16 code units). */
function fnv1a(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Returns an integer rotation in degrees within [-4,-1] ∪ [1,4]; never 0. */
export function rotationForId(id: string): number {
  return ROTATIONS[fnv1a(id) % ROTATIONS.length];
}
