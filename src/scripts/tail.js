// iOS Safari paints flat colour under its address bar past the end of the page, so there the page has a spare
// stretch of sky below the footer (body::after in site98.css). This keeps scrolling from resting in it.
let touching = false;
let stoppedAt = 0;
let lastY = 0;
let idle;

function stopAtFooter() {
  const tail = parseFloat(getComputedStyle(document.body, '::after').height);
  if (!tail || visualViewport.scale > 1.01) return; // no tail outside iOS; leave a zoomed page alone
  // clientHeight, not innerHeight: it stays at the full-size bar's height, so the footer clears the bar at both sizes
  const { scrollHeight, clientHeight } = document.documentElement;
  const end = Math.max(0, scrollHeight - clientHeight - tail);
  if (scrollY <= end + 1) return;
  // a smooth scroll cancels the flick's momentum; an instant one doesn't, and scroll-snap brings it back
  stoppedAt = performance.now();
  scrollTo({ top: end, behavior: 'smooth' });
}

addEventListener('scroll', () => {
  // moving down past the footer: stop it. Safari sends no touch events for a flick that lands while the page is still
  // coasting, so a stop can be overridden and need repeating, but repeating it every frame shakes the page
  if (!touching && scrollY > lastY && performance.now() - stoppedAt > 120) stopAtFooter();
  lastY = scrollY;
  // not scrollend: Safari also fires that for the drag itself, before the stop has begun
  clearTimeout(idle);
  idle = setTimeout(() => { if (!touching) stopAtFooter(); }, 150);
}, { passive: true });
addEventListener('touchstart', () => { touching = true; }, { passive: true });
for (const type of ['touchend', 'touchcancel']) {
  addEventListener(type, (e) => {
    if (e.touches.length) return;
    touching = false;
    stopAtFooter();
  }, { passive: true });
}
document.addEventListener('astro:page-load', stopAtFooter);
