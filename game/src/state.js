// The game state: coins, day, market, rack and word tray, and every move a
// player can make. Pure logic, no DOM: render.js paints whatever this holds,
// and shots.js stages it for screenshots.
import {
  DAYS, GOAL_COINS, MIN_WORD, RACK_MAX, START_COINS,
} from './config.js';
import { freshMarket, nextDayMarket } from './market.js';
import { createRandom } from './random.js';
import { isWord, wordPrice } from './words.js';

export const PHASE_START = 'start';
export const PHASE_PLAY = 'play';
export const PHASE_END = 'end';

export function createGame(seed) {
  const rand = createRandom(seed);
  return {
    rand,
    phase: PHASE_START,
    day: 1,
    coins: START_COINS,
    market: freshMarket(rand),
    rack: [],
    tray: [],
    message: 'Welcome to the market! Buy letters, spell a word, sell it for a profit.',
    messageKind: 'info',
    wordsSold: 0,
    coinsEarned: 0,
    bestWord: '',
    bestPrice: 0,
    streak: 0,
    lastSale: null,
    won: false,
    howToOpen: false,
  };
}

export function startPlaying(game) {
  game.phase = PHASE_PLAY;
  game.message = 'Day 1: click a letter tile to buy it. Cheap letters are the bargain hunt.';
  game.messageKind = 'info';
}

function say(game, text, kind) {
  game.message = text;
  game.messageKind = kind;
}

// Buy one market tile into the rack, if the player can afford it and has room.
export function buyLetter(game, tileId) {
  const tile = game.market.find((t) => t.id === tileId);
  if (!tile) return false;
  if (game.rack.length >= RACK_MAX) {
    say(game, `Rack full — sell a word first (max ${RACK_MAX} letters).`, 'bad');
    return false;
  }
  if (game.coins < tile.price) {
    say(game, `Not enough coins for ${tile.letter} ($${tile.price}). Sell a word first.`, 'bad');
    return false;
  }
  game.coins -= tile.price;
  game.market = game.market.filter((t) => t.id !== tileId);
  game.rack.push({ letter: tile.letter, cost: tile.price });
  say(game, `Bought ${tile.letter} for $${tile.price}. Spell a word with your rack.`, 'info');
  return true;
}

// Move a rack letter into the word tray, keeping its order.
export function placeLetter(game, rackIndex) {
  const held = game.rack[rackIndex];
  if (!held) return false;
  game.rack.splice(rackIndex, 1);
  game.tray.push(held);
  return true;
}

// Take a tray letter back into the rack.
export function unplaceLetter(game, trayIndex) {
  const held = game.tray[trayIndex];
  if (!held) return false;
  game.tray.splice(trayIndex, 1);
  game.rack.push(held);
  return true;
}

export function trayWord(game) {
  return game.tray.map((t) => t.letter).join('');
}

export function clearTray(game) {
  while (game.tray.length > 0) game.rack.push(game.tray.pop());
}

// Sell the word in the tray. Returns its payout, or null with a message.
export function sellWord(game) {
  const word = trayWord(game);
  if (word.length < MIN_WORD) {
    say(game, `"${word || '…'}" is too short — a word needs at least ${MIN_WORD} letters.`, 'bad');
    return null;
  }
  if (!isWord(word)) {
    game.streak = 0;
    say(game, `"${word}" is not in the market dictionary. Try another word.`, 'bad');
    return null;
  }
  const sale = wordPrice(word);
  const spent = game.tray.reduce((sum, t) => sum + t.cost, 0);
  game.coins += sale.total;
  game.wordsSold += 1;
  game.coinsEarned += sale.total;
  game.streak += 1;
  if (sale.total > game.bestPrice) {
    game.bestPrice = sale.total;
    game.bestWord = word;
  }
  game.lastSale = { word, ...sale, spent, profit: sale.total - spent };
  game.tray = [];
  const profitWord = sale.total - spent >= 0 ? `Profit $${sale.total - spent}` : `Loss $${spent - sale.total}`;
  say(
    game,
    `SOLD "${word}" for $${sale.total}! ${sale.points} pts × $2 + $${sale.bonus} bonus. ${profitWord}.`,
    'good',
  );
  if (game.coins >= GOAL_COINS) endGame(game, true);
  return sale;
}

// Close the day: prices move, the stall refills, and the last day ends the game.
export function endDay(game) {
  if (game.phase !== PHASE_PLAY) return;
  clearTray(game);
  if (game.day >= DAYS) {
    endGame(game, game.coins >= GOAL_COINS);
    return;
  }
  game.day += 1;
  game.market = nextDayMarket(game.market, game.rand);
  say(game, `Day ${game.day}: prices moved overnight — look for the falling arrows.`, 'info');
}

export function endGame(game, won) {
  game.phase = PHASE_END;
  game.won = won;
  game.lastSale = game.lastSale;
  if (won) say(game, `You reached $${GOAL_COINS}! The market is yours.`, 'good');
  else say(game, `Day ${DAYS} is over at $${game.coins} — short of $${GOAL_COINS}. Play again!`, 'bad');
}

export function playAgain(game) {
  const fresh = createGame(Math.floor(game.rand.next() * 4294967296));
  Object.assign(game, fresh, { phase: PHASE_PLAY });
  game.message = 'A fresh market! Buy low, spell high, reach $100.';
  game.messageKind = 'info';
}
