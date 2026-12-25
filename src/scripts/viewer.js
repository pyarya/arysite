let current = null; // the .art-card being shown

function show(card) {
  const viewer = document.getElementById('viewer');
  const img = card.querySelector('img');
  const viewerImg = document.getElementById('viewer-img');
  current = card;
  // the window takes the picture's shape before it loads (.pic98 in site98.css)
  viewer.style.setProperty('--w', img.getAttribute('width'));
  viewer.style.setProperty('--h', img.getAttribute('height'));
  viewerImg.hidden = true; // or the last picture stays up until this one arrives
  viewerImg.onload = () => { viewerImg.hidden = false; };
  viewerImg.onerror = () => { // no AVIF support: the card's WebP
    viewerImg.onerror = viewerImg.onload; // that failed too: show the alt text
    viewerImg.src = img.src;
  };
  viewerImg.src = img.dataset.full;
  viewerImg.alt = img.alt;
  document.getElementById('viewer-title').textContent = card.dataset.id;
  document.getElementById('viewer-date').textContent = card.dataset.date;
  const desc = document.getElementById('viewer-desc');
  desc.textContent = (card.dataset.description ?? '').trim();
  desc.hidden = !desc.textContent;
  if (!viewer.open) viewer.showModal();
  viewer.querySelector('.scroll').scrollTop = 0;
}

// delegated, so it works before the page finishes loading and view transitions don't stack listeners
document.addEventListener('click', (e) => {
  const img = e.target.closest('.art-card img');
  if (img) return show(img.closest('.art-card'));
  const viewer = e.target.closest('#viewer');
  if (!viewer) return;
  if (e.target.closest('[data-close]')) return viewer.close();
  if (e.target !== viewer) return;
  // a click on the backdrop lands on the dialog itself, outside its box
  const r = viewer.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) viewer.close();
});

// arrows step (no wrap) through the shown pieces in date order (data-i, set by the art page); Escape is the dialog's own
document.addEventListener('keydown', (e) => {
  if (!document.getElementById('viewer')?.open) return;
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  e.stopPropagation(); // the Projects page's arrow-key listener outlives it and would take this dialog for its own
  // filtered-out cards aren't in the grid, so this is exactly what's on screen
  const shown = [...document.querySelectorAll('.art-grid .art-card')].sort((a, b) => a.dataset.i - b.dataset.i);
  const next = shown[shown.indexOf(current) + step]; // undefined past either end: stays put
  if (next) show(next);
}, true); // capture: runs before that listener

// never swap pages with the browser in modal mode
document.addEventListener('astro:before-swap', () => document.getElementById('viewer')?.close());
