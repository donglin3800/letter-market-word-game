// Paints the whole game from state: header, market stall, rack, word tray,
// stats and the three overlays. Every re-render rebuilds the board from the
// state object, so a staged screenshot state paints exactly like live play.
import { DAYS, GOAL_COINS, LETTER_POINTS, MIN_WORD, RACK_MAX } from './config.js';
import { trayWord } from './state.js';
import { TRY_WORDS, isWord, wordPrice } from './words.js';

function trendMark(tile) {
  if (tile.trend > 0) return `<span class="trend up">▲ $${tile.price}</span>`;
  if (tile.trend < 0) return `<span class="trend down">▼ $${tile.price}</span>`;
  return `<span class="trend flat">– $${tile.price}</span>`;
}

function marketHtml(game) {
  return game.market.map((tile) => `
    <button class="tile" data-buy="${tile.id}" ${game.phase !== 'play' ? 'disabled' : ''}>
      <span class="tile-letter">${tile.letter}</span>
      <span class="tile-points">${LETTER_POINTS[tile.letter]} pts</span>
      ${trendMark(tile)}
    </button>`).join('');
}

function rackHtml(game) {
  let html = '';
  for (let i = 0; i < RACK_MAX; i += 1) {
    const held = game.rack[i];
    html += held
      ? `<button class="rack-letter" data-place="${i}">${held.letter}<span>$${held.cost}</span></button>`
      : '<span class="rack-slot"></span>';
  }
  return html;
}

function trayHtml(game) {
  if (game.tray.length === 0) {
    return '<span class="tray-hint">Click rack letters to spell a word here…</span>';
  }
  return game.tray.map((held, i) => `
    <button class="tray-letter" data-unplace="${i}">${held.letter}</button>`).join('');
}

function statsHtml(game) {
  return `
    <div><b>${game.wordsSold}</b><span>words sold</span></div>
    <div><b>${game.bestWord || '—'}</b><span>best word ${game.bestPrice ? `$${game.bestPrice}` : ''}</span></div>
    <div><b>${game.streak}</b><span>word streak</span></div>
    <div><b>$${game.coinsEarned}</b><span>earned selling</span></div>`;
}

function saleHtml(game) {
  const sale = game.lastSale;
  if (!sale) return '';
  return `<div class="sale-banner">SOLD “${sale.word}” for $${sale.total} · ${sale.points} pts × $2 + $${sale.bonus} bonus · spent $${sale.spent} · profit $${sale.profit}</div>`;
}

export function howToHtml() {
  return `
    <h2>How to play — buy low, spell high</h2>
    <ol class="howto-steps">
      <li><b>Buy letters</b> from the market stall. Each tile shows its price and its points. Prices move every day — falling arrows are bargains.</li>
      <li><b>Spell a word</b> of ${MIN_WORD}+ letters: click your rack letters in order, or type them. Click a tray letter to take it back.</li>
      <li><b>Sell the word</b> for <b>points × $2 + $3 per extra letter</b>. Rare letters (Q, Z, J, X) are worth 8–10 points each.</li>
      <li><b>Reach $${GOAL_COINS} in ${DAYS} days.</b> Press End Day to move prices overnight. Unsold letters stay in your rack.</li>
    </ol>
    <p class="howto-note">Try first: ${TRY_WORDS.map((w) => `<b>${w}</b>`).join(' · ')} — any everyday English word of 3–7 letters in the market dictionary sells.</p>
    <p class="howto-controls">Controls: mouse or keyboard — type letters, <b>Enter</b> sells, <b>Backspace</b> takes a letter back, <b>N</b> ends the day.</p>`;
}

export function render(game) {
  const coinsEl = document.getElementById('coins');
  const dayEl = document.getElementById('day');
  const goalFill = document.getElementById('goal-fill');
  const goalText = document.getElementById('goal-text');
  const marketEl = document.getElementById('market');
  const rackEl = document.getElementById('rack');
  const trayEl = document.getElementById('tray');
  const wordEl = document.getElementById('word-preview');
  const messageEl = document.getElementById('message');
  const statsEl = document.getElementById('stats');
  const saleEl = document.getElementById('sale');

  coinsEl.textContent = `$${game.coins}`;
  dayEl.textContent = `Day ${game.day} / ${DAYS}`;
  goalFill.style.width = `${Math.min(100, (game.coins / GOAL_COINS) * 100)}%`;
  goalText.textContent = `$${game.coins} of $${GOAL_COINS} goal`;
  marketEl.innerHTML = marketHtml(game);
  rackEl.innerHTML = rackHtml(game);
  trayEl.innerHTML = trayHtml(game);
  const word = trayWord(game);
  if (word.length >= MIN_WORD && !isWord(word)) {
    wordEl.textContent = `"${word}" — not in the market dictionary. Try another word.`;
    wordEl.classList.remove('ready');
  } else if (word.length >= MIN_WORD) {
    const price = wordPrice(word);
    wordEl.textContent = `"${word}" · ${price.points} pts → sells for $${price.total}`;
    wordEl.classList.add('ready');
  } else {
    wordEl.textContent = word ? `"${word}" — needs ${MIN_WORD - word.length} more letter${MIN_WORD - word.length > 1 ? 's' : ''}` : 'Your word appears here';
    wordEl.classList.remove('ready');
  }
  messageEl.textContent = game.message;
  messageEl.className = `message ${game.messageKind}`;
  statsEl.innerHTML = statsHtml(game);
  saleEl.innerHTML = saleHtml(game);

  document.getElementById('sell-btn').disabled = game.phase !== 'play' || word.length < MIN_WORD;
  document.getElementById('endday-btn').disabled = game.phase !== 'play';
  document.getElementById('start-overlay').hidden = game.phase !== 'start';
  document.getElementById('howto-overlay').hidden = !game.howToOpen;
  const endOverlay = document.getElementById('end-overlay');
  endOverlay.hidden = game.phase !== 'end';
  if (game.phase === 'end') {
    document.getElementById('end-title').textContent = game.won ? '🎉 MARKET MASTER!' : 'The market closed…';
    document.getElementById('end-text').textContent = game.won
      ? `You reached $${GOAL_COINS} on day ${game.day} with $${game.coins}. ${game.wordsSold} words sold, best word “${game.bestWord}” for $${game.bestPrice}.`
      : `You finished day ${DAYS} with $${game.coins}, short of $${GOAL_COINS}. Best word “${game.bestWord || '—'}” earned $${game.bestPrice}. Buy the falling letters next time!`;
  }
  const status = document.getElementById('status');
  status.textContent = `${game.message} Coins $${game.coins}. Day ${game.day} of ${DAYS}.`;
}
