let current = null; // the .art-card being shown

function show(card) {
  const viewer = document.getElementById('viewer');
  const img = card.querySelector('img');
  const viewerImg = document.getElementById('viewer-img');
  current = card;
  viewerImg.src = img.dataset.full || img.currentSrc;
  viewerImg.alt = img.alt;
  const desc = card.dataset.description || '';
  // a small 98.css window: the piece's id in the title bar, date and description in the body
  document.getElementById('viewer-meta').innerHTML = `<div class="title-bar"><div class="title-bar-text">${card.dataset.id || ''}</div>` +
    `<div class="title-bar-controls"><button type="button" aria-label="Close"></button></div></div>` +
    `<div class="window-body"><p class="meta-date">${card.dataset.date || ''}</p>${desc ? `<p class="prose">${desc}</p>` : ''}</div>`;
  requestAnimationFrame(() => viewer.classList.add('open'));
}

document.addEventListener('astro:page-load', () => {
  const viewer = document.getElementById('viewer');
  if (!viewer) return;
  document.querySelectorAll('.art-card img').forEach((img) => {
    img.addEventListener('click', () => show(img.closest('.art-card')));
  });

  // the backdrop, the corner × and the caption window's close button all close it
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer || e.target.closest('.close, [aria-label="Close"]')) {
      viewer.classList.remove('open');
    }
  });
});

// Escape closes, arrows step (no wrap) through the shown pieces in date order (data-i, set by the art page);
// registered once, outside page-load, so view transitions don't stack listeners
document.addEventListener('keydown', (e) => {
  const viewer = document.getElementById('viewer');
  if (!viewer?.classList.contains('open')) return;
  if (e.key === 'Escape') viewer.classList.remove('open');
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!step || !current) return;
  e.preventDefault();
  // filtered-out cards aren't in the grid, so this is exactly what's on screen
  const shown = [...document.querySelectorAll('.art-grid .art-card')].sort((a, b) => a.dataset.i - b.dataset.i);
  const next = shown[shown.indexOf(current) + step]; // undefined past either end: stays put
  if (next) show(next);
});
