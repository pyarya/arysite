document.addEventListener('astro:page-load', () => {
    const viewer = document.getElementById('viewer');
    const viewerImg = document.getElementById('viewer-img');
    const viewerMeta = document.getElementById('viewer-meta');
    const closeBtn = viewer.querySelector('.close');
  
    document.querySelectorAll('.art-card img').forEach((img) => {
      img.addEventListener('click', () => {
        const card = img.closest('.art-card');
        viewerImg.src = img.dataset.full || img.currentSrc;
        viewerImg.alt = img.alt;
        const desc = card.dataset.description || '';
        // a small 98.css window: the piece's id in the title bar, date and description in the body
        viewerMeta.innerHTML = `<div class="title-bar"><div class="title-bar-text">${card.dataset.id || ''}</div></div>` +
          `<div class="window-body"><p class="meta-date">${card.dataset.date || ''}</p>${desc ? `<p class="prose">${desc}</p>` : ''}</div>`;
        requestAnimationFrame(() => viewer.classList.add('open'));
      });
    });
  
    closeBtn.addEventListener('click', () => {
      viewer.classList.remove('open');
    });
  
    viewer.addEventListener('click', (e) => {
      if (e.target === viewer) {
        viewer.classList.remove('open');
      }
    });
  });