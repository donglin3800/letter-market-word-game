// Letter Market: the numbers behind the trading floor.
// One game lasts DAYS market days. Start with START_COINS, win by reaching GOAL_COINS.
// A word sells for its letter points x SELL_MULTIPLIER, plus LENGTH_BONUS for each
// letter past the third. Buying a letter costs its market price; the rack holds RACK_MAX.
export const DAYS = 10;
export const GOAL_COINS = 100;
export const START_COINS = 20;
export const RACK_MAX = 7;
export const MARKET_SIZE = 12;
export const MIN_WORD = 3;
export const SELL_MULTIPLIER = 2;
export const LENGTH_BONUS = 3;
export const PRICE_MIN = 1;
export const PRICE_MAX = 9;

// Scrabble-style point value of each letter. Rare letters pay more when sold,
// which is why the market charges more for them on a good day.
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// How often each letter shows up on the market stall, by weight.
export const LETTER_WEIGHTS = {
  A: 9, B: 2, C: 2, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1, L: 4,
  M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 4, T: 6, U: 4, V: 2, W: 2, X: 1,
  Y: 2, Z: 1,
};

export function letterPoints(letter) {
  return LETTER_POINTS[letter] ?? 1;
}

// A letter's opening price: dearer letters cost more, with a little noise.
export function openingPrice(letter, rand) {
  const base = Math.max(1, Math.round(letterPoints(letter) / 2));
  return clamp(base + rand.int(-1, 1), PRICE_MIN, PRICE_MAX);
}

export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}
