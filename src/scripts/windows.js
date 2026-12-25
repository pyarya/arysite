import { navigate } from 'astro:transitions/client';

// a window's X (Window.astro)
document.addEventListener('click', (e) => {
  const x = e.target.closest('[data-href]');
  if (x) navigate(x.dataset.href);
});

// people double-click icons and pictures: the first click opens, the second must not open it again, or close the dialog
// that just opened by landing on its backdrop. On window, to run before the pages' own listeners on document
window.addEventListener('click', (e) => {
  if (e.detail < 2 || !e.target.closest('.desk98 a') && e.target.tagName !== 'DIALOG') return;
  e.preventDefault();
  e.stopPropagation();
}, true);

// Switching pages shrinks the old window into its desktop icon and grows the new one out of its own (desk-close and
// desk-open in site98.css). Each page highlights its icon, so the two pages say which icons those are.
const iconOf = (page) => page.querySelector('[data-icon][aria-current]')?.dataset.icon;
const mainBox = () => document.querySelector('main').getBoundingClientRect();
let icons, centres, oldBox;

// an icon's centre on the screen; undefined if it isn't there (404) or is hidden (phones, away from Home)
function centre(icon) {
  const box = document.querySelector(`[data-icon="${icon}"]`)?.getBoundingClientRect();
  return box?.width ? [box.x + box.width / 2, box.y + box.height / 2] : undefined;
}

// --close-x/-y or --open-x/-y, measured from main's corner; without an icon, the bottom centre of the screen
function setOrigin(name, [x, y] = [innerWidth / 2, innerHeight], box) {
  document.documentElement.style.setProperty(`--${name}-x`, `${x - box.x}px`);
  document.documentElement.style.setProperty(`--${name}-y`, `${y - box.y}px`);
}

document.addEventListener('astro:before-swap', (e) => {
  icons = [iconOf(document), iconOf(e.newDocument)];
  centres = icons.map(centre);
  oldBox = mainBox();
  setOrigin('close', centres[0], oldBox); // browsers without view transitions close the old window before the swap
});
document.addEventListener('astro:after-swap', () => {
  // an icon hidden on the old page can be showing now: phones, back on Home
  const [from, to] = centres.map((c, i) => c ?? centre(icons[i]));
  // the swap cleared <html>'s attributes
  setOrigin('close', from, oldBox);
  setOrigin('open', to, mainBox());
  document.documentElement.classList.add('nav98');
});
