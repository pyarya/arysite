document.addEventListener('astro:page-load', () => {
  const posts = document.querySelectorAll('.post-row');
  const buttons = document.querySelectorAll('.tag-filter');
  const active = new Set();

  function update() {
    posts.forEach(post => {
      const tags = post.dataset.tags ? post.dataset.tags.split(',') : [];
      post.hidden = !(active.size === 0 || [...active].every(t => tags.includes(t)));
    });
  }

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const tag = btn.dataset.tag;
      if (active.has(tag)) active.delete(tag);
      else active.add(tag);
      btn.classList.toggle('on', active.has(tag));
      btn.setAttribute('aria-pressed', String(active.has(tag)));
      update();
    });
  });
});
