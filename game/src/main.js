// Boot: read ?seed=N and ?shot=start|play|sold|end from the URL, build the
// game, wire input, and paint. A ?shot= scene stages a fixed state and paints
// it twice, then sets window.__shotReady for the screenshot driver.
import { createGame } from './state.js';
import { howToHtml, render } from './render.js';
import { wireInput } from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const game = createGame(seed);
wireInput(game, render);

// The how-to text lives in render.js; the start panel and the help panel share it.
document.getElementById('start-howto').innerHTML = howToHtml();
document.getElementById('howto-body').innerHTML = howToHtml();

if (shot) {
  stageShot(shot, game);
  let painted = 0;
  const paint = () => {
    render(game);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  render(game);
}
