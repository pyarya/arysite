// iOS Safari paints flat colour under its address bar past the end of the page, and behind the status bar at the very
// top, so there the page has a spare stretch of sky below the last window and above the first (body::after and body's
// padding in site98.css). This keeps scrolling from resting in them.
let touching = false;
let stoppedAt = 0;
let lastY = 0;
let idle;

// moving: which way the page is going (below 0 is up); a page already on its way back is left alone
function stopAtEnds(moving = 0) {
  const tail = parseFloat(getComputedStyle(document.body, '::after').height);
  if (!tail || visualViewport.scale > 1.01) return; // no spare sky outside iOS; leave a zoomed page alone
  const top = parseFloat(getComputedStyle(document.body).paddingTop);
  // clientHeight, not innerHeight: it stays at the full-size bar's height, so the page clears the bar at both sizes
  const { scrollHeight, clientHeight } = document.documentElement;
  const end = Math.max(top, scrollHeight - clientHeight - tail);
  const back = Math.min(Math.max(scrollY, top), end) - scrollY;
  if (Math.abs(back) <= 1 || back * moving > 0) return;
  // a smooth scroll cancels the flick's momentum; an instant one doesn't, and scroll-snap brings it back
  stoppedAt = performance.now();
  scrollTo({ top: scrollY + back, behavior: 'smooth' });
}

addEventListener('scroll', () => {
  // moving past an end of the page: stop it. Safari sends no touch events for a flick that lands while the page is still
  // coasting, so a stop can be overridden and need repeating, but repeating it every frame shakes the page
  if (!touching && performance.now() - stoppedAt > 120) stopAtEnds(scrollY - lastY);
  lastY = scrollY;
  // not scrollend: Safari also fires that for the drag itself, before the stop has begun
  clearTimeout(idle);
  idle = setTimeout(() => { if (!touching) stopAtEnds(); }, 150);
}, { passive: true });
addEventListener('touchstart', () => { touching = true; }, { passive: true });
for (const type of ['touchend', 'touchcancel']) {
  addEventListener(type, (e) => {
    if (e.touches.length) return;
    touching = false;
    stopAtEnds();
  }, { passive: true });
}
document.addEventListener('astro:page-load', () => stopAtEnds());
// the next page also opens below the spare sky, and so does one Safari brings back from its cache; the first one does so
// in BaseLayout.astro
function skipSpareSky() {
  const top = parseFloat(getComputedStyle(document.body).paddingTop);
  if (scrollY < top) scrollTo({ top, behavior: 'instant' });
}
document.addEventListener('astro:after-swap', skipSpareSky);
addEventListener('pageshow', skipSpareSky);
