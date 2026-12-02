// The market stall: twelve letter tiles for sale, each with a price that moves.
// Prices wander a little every day, so a letter that is dear today may be cheap
// tomorrow, and the clever player buys low and sells the word high.
import { LETTER_WEIGHTS, MARKET_SIZE, PRICE_MAX, PRICE_MIN, clamp, openingPrice } from './config.js';
import { weightedLetter } from './random.js';

let nextTileId = 1;

export function freshTile(letter, rand) {
  const price = openingPrice(letter, rand);
  return { id: nextTileId++, letter, price, previous: price, trend: 0 };
}

export function freshMarket(rand) {
  const tiles = [];
  while (tiles.length < MARKET_SIZE) {
    const letter = weightedLetter(LETTER_WEIGHTS, rand);
    // No more than two of the same letter on the stall at once.
    if (tiles.filter((t) => t.letter === letter).length >= 2) continue;
    tiles.push(freshTile(letter, rand));
  }
  return tiles;
}

// Overnight the prices move: each tile drifts by -2..+2, clamped to $1..$9,
// and the stall is topped back up to twelve tiles with fresh letters.
export function nextDayMarket(tiles, rand) {
  const moved = tiles.map((tile) => {
    const price = clamp(tile.price + rand.int(-2, 2), PRICE_MIN, PRICE_MAX);
    return { ...tile, price, previous: tile.price, trend: price - tile.price };
  });
  while (moved.length < MARKET_SIZE) {
    const letter = weightedLetter(LETTER_WEIGHTS, rand);
    if (moved.filter((t) => t.letter === letter).length >= 2) continue;
    moved.push(freshTile(letter, rand));
  }
  return moved;
}

export function cheapestTile(tiles) {
  return tiles.reduce((best, tile) => (tile.price < best.price ? tile : best), tiles[0]);
}
