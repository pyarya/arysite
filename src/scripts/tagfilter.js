// delegated, so a tap works before the page finishes loading
document.addEventListener('click', (e) => {
  const btn = e.target.closest('.tag-filter');
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(btn.getAttribute('aria-pressed') !== 'true'));
  const active = [...document.querySelectorAll('.tag-filter[aria-pressed="true"]')].map((b) => b.dataset.tag);
  document.querySelectorAll('.post-row').forEach((post) => {
    const tags = post.dataset.tags.split(',');
    post.hidden = !active.every((t) => tags.includes(t));
  });
});
