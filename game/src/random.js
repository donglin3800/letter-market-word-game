// A small seeded random source, so a screenshot seed always stages the same market.
// mulberry32: tiny, fast, and good enough for shuffling letters and prices.
export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next,
    int(low, high) {
      return low + Math.floor(next() * (high - low + 1));
    },
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
    // Fisher-Yates shuffle, in place, driven by this source.
    shuffle(list) {
      for (let i = list.length - 1; i > 0; i -= 1) {
        const j = Math.floor(next() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    },
  };
}

// Pick a letter by the weights in config: common letters turn up far more often.
export function weightedLetter(weights, rand) {
  const entries = Object.entries(weights);
  let total = 0;
  for (const [, weight] of entries) total += weight;
  let roll = rand.next() * total;
  for (const [letter, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return letter;
  }
  return 'E';
}
