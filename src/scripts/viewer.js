document.addEventListener('astro:page-load', () => {
    const viewer = document.getElementById('viewer');
    const viewerImg = document.getElementById('viewer-img');
    const viewerMeta = document.getElementById('viewer-meta');
  
    document.querySelectorAll('.art-card img').forEach((img) => {
      img.addEventListener('click', () => {
        const card = img.closest('.art-card');
        viewerImg.src = img.dataset.full || img.currentSrc;
        viewerImg.alt = img.alt;
        const desc = card.dataset.description || '';
        // a small 98.css window: the piece's id in the title bar, date and description in the body
        viewerMeta.innerHTML = `<div class="title-bar"><div class="title-bar-text">${card.dataset.id || ''}</div>` +
          `<div class="title-bar-controls"><button type="button" aria-label="Close"></button></div></div>` +
          `<div class="window-body"><p class="meta-date">${card.dataset.date || ''}</p>${desc ? `<p class="prose">${desc}</p>` : ''}</div>`;
        requestAnimationFrame(() => viewer.classList.add('open'));
      });
    });
  
    // the backdrop, the corner × and the caption window's close button all close it
    viewer.addEventListener('click', (e) => {
      if (e.target === viewer || e.target.closest('.close, [aria-label="Close"]')) {
        viewer.classList.remove('open');
      }
    });
  });