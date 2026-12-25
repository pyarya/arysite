// Drag windows by their title bars, like real windows. Delegated, so it covers every page and dialog.
const barOf = (e) => {
  const bar = !e.target.closest('button') && e.target.closest('.title-bar');
  return bar && getComputedStyle(bar).touchAction === 'none' ? bar : null; // not on phones, see site98.css
};
let z = 1;

document.addEventListener('mousedown', (e) => {
  if (barOf(e)) e.preventDefault(); // else a quick pull starts a native drag of whatever picture it crosses
});

document.addEventListener('pointerdown', (e) => {
  const bar = barOf(e);
  if (!bar || e.button !== 0) return;
  const win = bar.closest('.window');
  win.style.zIndex = ++z; // the window you grab comes to the front
  let [x, y = 0] = (win.style.translate || '0').split(' ').map(parseFloat);
  const r = win.getBoundingClientRect();
  const left = r.left - x, top = r.top - y; // untranslated position
  const sx = e.clientX - x, sy = e.clientY - y;
  bar.setPointerCapture(e.pointerId);
  const move = (e) => {
    // keep at least part of the title bar on screen
    x = Math.min(Math.max(e.clientX - sx, 60 - left - r.width), innerWidth - left - 60);
    y = Math.min(Math.max(e.clientY - sy, 0 - top), innerHeight - top - 30);
    win.style.translate = `${x}px ${y}px`;
  };
  bar.addEventListener('pointermove', move);
  bar.addEventListener('lostpointercapture', () => {
    bar.removeEventListener('pointermove', move);
    // moving a window doesn't lengthen the page: add room to scroll to the end of one dragged down
    const bottom = (el) => el.getBoundingClientRect().bottom;
    const lowest = Math.max(...[...document.querySelectorAll('main .window:not(dialog, dialog *)')].map(bottom));
    document.body.style.paddingBottom = `${Math.max(0, lowest - bottom(document.querySelector('main')))}px`;
  }, { once: true });
});

// a narrower screen could leave a dragged window out of reach. Width only: a phone's address bar changes the height
let width = innerWidth;
addEventListener('resize', () => {
  if (innerWidth === width) return;
  width = innerWidth;
  for (const win of document.querySelectorAll('main .window')) win.style.translate = '';
  document.body.style.paddingBottom = '';
});

// a dialog opens in its usual place every time
document.addEventListener('close', (e) => { e.target.style.translate = ''; }, true);
