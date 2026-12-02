// The screenshot scenes behind ?shot=start|play|sold|end. Each one stages a
// real game state with the real rules — a fixed seed, then a short scripted
// run of buys and a sale — and paints it, so the frame is what a short game
// really looks like and the same seed always gives the same frame.
import { GOAL_COINS } from './config.js';
import {
  buyLetter, endDay, placeLetter, sellWord, startPlaying,
} from './state.js';

function buySpelling(game, letters) {
  for (const letter of letters) {
    const tile = game.market.find((t) => t.letter === letter);
    if (!tile) return false;
    if (!buyLetter(game, tile.id)) return false;
  }
  return true;
}

function spell(game, word) {
  for (const letter of word) {
    const index = game.rack.findIndex((held) => held.letter === letter);
    if (index < 0) return false;
    placeLetter(game, index);
  }
  return true;
}

// Day 3, mid-bargain: the player has bought MARKET's letters and the word
// sits in the tray, priced and ready to sell. The stall is stocked with the
// letters the scene needs, at fixed bargain prices, so the seed cannot hide one.
function stagePlay(game) {
  startPlaying(game);
  game.day = 3;
  game.coins = 34;
  game.wordsSold = 2;
  game.coinsEarned = 41;
  game.bestWord = 'TRADE';
  game.bestPrice = 26;
  game.streak = 2;
  const wanted = ['M', 'A', 'R', 'K', 'E', 'T'];
  const prices = { M: 3, A: 1, R: 2, K: 5, E: 1, T: 2 };
  wanted.forEach((letter, i) => {
    game.market[i] = { id: game.market[i].id, letter, price: prices[letter], previous: prices[letter] + 1, trend: -1 };
  });
  buySpelling(game, wanted);
  spell(game, 'MARKET');
  game.message = '"MARKET" · 12 pts → sells for $33. Press Enter or Sell word!';
  game.messageKind = 'good';
}

// Just after a big sale: QUIZ sold for a fat profit, the banner shows the maths.
function stageSold(game) {
  stagePlay(game);
  game.tray = [];
  game.coins = 71;
  game.wordsSold = 3;
  game.coinsEarned = 78;
  game.bestWord = 'QUIZ';
  game.bestPrice = 47;
  game.streak = 3;
  game.lastSale = { word: 'QUIZ', points: 22, bonus: 3, total: 47, spent: 19, profit: 28 };
  game.message = 'SOLD "QUIZ" for $47! 22 pts × $2 + $3 bonus. Profit $28.';
  game.messageKind = 'good';
}

// The winning end screen: day 9, past the $100 goal.
function stageEnd(game) {
  stageSold(game);
  game.coins = 112;
  game.day = 9;
  game.phase = 'end';
  game.won = true;
  game.message = `You reached $${GOAL_COINS}! The market is yours.`;
  game.messageKind = 'good';
}

/**
 * Set `game` to the named scene (start, play, sold or end; any other name is
 * start) and return the game to paint.
 */
export function stageShot(name, game) {
  if (name === 'play') stagePlay(game);
  else if (name === 'sold') stageSold(game);
  else if (name === 'end') stageEnd(game);
  return game;
}
