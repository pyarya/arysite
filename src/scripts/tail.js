// iOS Safari paints flat colour under its address bar past the end of the page, so there the page has a spare
// stretch of sky below the footer (body padding-bottom in site98.css). This keeps scrolling from resting in it.
let touching = false;
let settling = 0;

function clamp(behavior) {
  const tail = parseFloat(getComputedStyle(document.body).paddingBottom);
  if (!tail || visualViewport.scale > 1.01) return; // no tail outside iOS; leave a zoomed page alone
  const end = Math.max(0, document.documentElement.scrollHeight - innerHeight - tail);
  if (scrollY > end + 1) scrollTo({ top: end, behavior });
}

addEventListener('scroll', () => {
  if (!touching && !settling) clamp('instant'); // a flick stops at the footer
}, { passive: true });
addEventListener('touchstart', () => { touching = true; }, { passive: true });
for (const type of ['touchend', 'touchcancel']) {
  addEventListener(type, (e) => {
    if (e.touches.length) return;
    touching = false;
    clearTimeout(settling);
    clamp('smooth'); // pulled past the footer: spring back
    settling = setTimeout(() => { settling = 0; clamp('instant'); }, 450);
  }, { passive: true });
}
document.addEventListener('astro:page-load', () => clamp('instant'));
