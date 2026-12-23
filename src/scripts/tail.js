// iOS Safari paints flat colour under its address bar past the end of the page, so there the page has a spare
// stretch of sky below the footer (body::after in site98.css). This keeps scrolling from resting in it.
let touching = false;
let settling = false; // gliding back to the footer: a jump now would overshoot it

function clamp(behavior) {
  const tail = parseFloat(getComputedStyle(document.body, '::after').height);
  if (!tail || visualViewport.scale > 1.01) return; // no tail outside iOS; leave a zoomed page alone
  // clientHeight, not innerHeight: it stays at the full-size bar's height, so the footer clears the bar at both sizes
  const { scrollHeight, clientHeight } = document.documentElement;
  const end = Math.max(0, scrollHeight - clientHeight - tail);
  if (scrollY <= end + 1) return;
  scrollTo({ top: end, behavior });
  return true;
}

let idle;
addEventListener('scroll', () => {
  if (!touching && !settling) clamp('instant'); // a flick stops at the footer
  // not scrollend: Safari also fires that for the drag itself, before the glide has begun
  clearTimeout(idle);
  idle = setTimeout(() => { settling = !touching && !!clamp('smooth'); }, 150);
}, { passive: true });
addEventListener('touchstart', () => { touching = true; }, { passive: true });
for (const type of ['touchend', 'touchcancel']) {
  addEventListener(type, (e) => {
    if (e.touches.length) return;
    touching = false;
    settling = !!clamp('smooth'); // pulled past the footer: spring back
  }, { passive: true });
}
document.addEventListener('astro:page-load', () => clamp('instant'));
