// A small seeded generator (mulberry32) so the starfield, the belt rocks and the
// staged screenshot scenes are identical on every run with the same seed.
export function createRandom(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A value in [min, max) from a seeded generator. */
export function randomRange(rng, min, max) {
  return min + rng() * (max - min);
}

/** Pick one entry of an array from a seeded generator. */
export function randomPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
