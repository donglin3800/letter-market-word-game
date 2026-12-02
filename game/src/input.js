// Mouse and keyboard: one delegated click handler for the whole board plus
// keys — type a rack letter, Enter sells, Backspace takes a letter back,
// N ends the day, H opens the how-to panel, Space starts.
import {
  buyLetter, clearTray, endDay, placeLetter, playAgain, sellWord,
  startPlaying, trayWord, unplaceLetter,
} from './state.js';

// A tiny click blip, made with the Web Audio API so the game ships no sound files.
let audio = null;
export function blip(high) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = high ? 660 : 330;
    gain.gain.value = 0.05;
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.07);
  } catch {
    // Sound is garnish: a browser without audio still plays the game.
  }
}

export function wireInput(game, render) {
  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-buy],[data-place],[data-unplace],[data-action]');
    if (!target) return;
    if (target.dataset.buy) {
      if (buyLetter(game, Number(target.dataset.buy))) blip(false);
      render(game);
      return;
    }
    if (target.dataset.place) {
      placeLetter(game, Number(target.dataset.place));
      render(game);
      return;
    }
    if (target.dataset.unplace) {
      unplaceLetter(game, Number(target.dataset.unplace));
      render(game);
      return;
    }
    const action = target.dataset.action;
    if (action === 'start') {
      startPlaying(game);
      blip(true);
    } else if (action === 'sell') {
      if (sellWord(game)) blip(true);
    } else if (action === 'clear') {
      clearTray(game);
    } else if (action === 'endday') {
      endDay(game);
      blip(false);
    } else if (action === 'again') {
      playAgain(game);
      blip(true);
    } else if (action === 'howto') {
      game.howToOpen = true;
    } else if (action === 'close-howto') {
      game.howToOpen = false;
    }
    render(game);
  });

  document.addEventListener('keydown', (event) => {
    if (game.phase === 'start' && (event.key === ' ' || event.key === 'Enter')) {
      startPlaying(game);
      render(game);
      return;
    }
    if (game.phase === 'end' && event.key === 'Enter') {
      playAgain(game);
      render(game);
      return;
    }
    if (game.phase !== 'play' || game.howToOpen) return;
    const key = event.key.toUpperCase();
    if (key === 'ENTER') {
      if (sellWord(game)) blip(true);
    } else if (key === 'BACKSPACE') {
      if (game.tray.length > 0) unplaceLetter(game, game.tray.length - 1);
    } else if (key === 'N') {
      endDay(game);
    } else if (key === 'H') {
      game.howToOpen = true;
    } else if (/^[A-Z]$/.test(key)) {
      const index = game.rack.findIndex((held) => held.letter === key);
      if (index >= 0) placeLetter(game, index);
    } else {
      return;
    }
    render(game);
  });
}

export function describeTray(game) {
  return trayWord(game);
}
