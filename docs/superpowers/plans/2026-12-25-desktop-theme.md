# Desktop Theme Implementation Plan

> Changed while building: Projects kept the folder and `/projects-b/` is gone; the window is "About", with a Credits tab; the posts filter became a sort on Received; every window drags on computers.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every page read as one Windows 98 program opened from a desktop icon, with two versions of Projects to compare.

**Architecture:** A `DesktopIcons` component in the layout replaces `Taskbar` and `Footer`. Home absorbs the contact page and
the Projects bio. Projects' body moves to one component with a `layout` prop, rendered by two routes until Ary picks.

**Tech Stack:** Astro 7 (static), 98.css, plain CSS and TypeScript, Cloudflare Pages.

**Spec:** `docs/superpowers/specs/2026-12-25-desktop-theme-design.md`

## Global Constraints

- Work on branch `design/desktop-icons`, cut from `main`. Never merge or push without Ary's yes: `main` is live.
- No new dependencies. Tests use `node --test` on `dist/`; browser checks use Playwright installed in the scratchpad.
- Leave Ary's untracked files out of commits: `546d7518-….png`, `nature_1-3.png`, `Notes on communication.md`.
- Keep `compressHTML: true`, `cssTarget`, and `public/98/98.css` (`/admin` links it).
- Phone breakpoint is `max-width:720px`. Write it that way, not as a range.
- Use Ary's existing copy; don't write new bio text. No draggable icons, no filler UI.
- Art images stay `loading="lazy"`. The title-bar X stays where 98.css puts it.

## Review Focus

- Phone on its side (844×390): all five icons fit without being cut off (Task 3).
- A visitor scrolled deep into a post on a phone can still reach the X (Task 3).
- Browser Back plays the right animation, and a page with no icon (404) doesn't break it (Task 4).
- Resume.pdf still opens the Overleaf copy, and visits are still counted, once the bar that loaded both scripts is gone (Task 3).
- Leaving Art with a picture open doesn't leave the next page blocked (Task 6).

## Parallel execution

Ary asked for a swarm. Task 0 is the shared base. Tasks 1, 2, 3, 5 and 6 then run at once, each in its own worktree and
branch, and are merged into `design/desktop-icons` after review. Task 4 starts once 3 is merged; 7 and 8 come last.
To keep them apart: only Task 1 edits `index.astro`; only Task 6 touches `viewer.css`; only Task 3 edits `Taskbar.astro`
(by deleting it). Each task has its own test file, `tests/<name>.test.mjs`.

## Files

| File | Change |
|---|---|
| `src/components/DesktopIcons.astro` | new: the icons; loads `resumebutton.js` and `analytics.js` |
| `src/components/ProjectsView.astro` | new: everything now in `projects.astro`, plus the `layout` prop |
| `src/pages/projects-b.astro` | new, temporary |
| `src/scripts/windows.js` | new: X button and minimize/open origins |
| `public/_redirects`, `tests/*.mjs` | new |
| `src/components/{Taskbar,Footer}.astro`, `src/pages/about.astro`, `src/styles/viewer.css` | deleted |
| `BaseLayout`, `MDPostLayout`, `Window`, `index`, `projects`, `posts`, `art`, `404`, `viewer.js`, `tail.js`, `site98.css` | modified |

---

### Task 0: Shared base

`Window` prop `icon?: string` (image URL; no icon when omitted), passed per the spec's table; `"test": "node --test 'tests/*.test.mjs'"`;
and `tests/helpers.mjs` exporting `page(path: string): string`, which reads `dist/<path>/index.html`.

### Task 1: Home becomes "About Aryan"

**Files:** Modify `src/pages/index.astro`, `src/styles/site98.css`. Create `public/_redirects`, `tests/home.test.mjs`. Delete `src/pages/about.astro`.

**Interfaces:** Consumes Task 0's `icon` prop and `page()`. Leaves Home without its own icon row: Task 3 supplies the icons from the layout.

- [ ] **Step 1:** Write the tests:

```js
test('home is the About box', () => {
  const h = page('');
  for (const s of ['About Aryan', 'mailto:aryal2@ualberta.ca', 'linkedin.com/in/aryanaryal', 'github.com/pyarya',
    'letterboxd.com/ary_arya', 'I spent four years on ARVP', 'x.com/TheLordFlygon', 'github.com/jdan/98.css',
    'github.com/pyarya/website']) assert.ok(h.includes(s), s);
});
test('contact page is gone and redirects', () => {
  assert.ok(!existsSync('dist/about'));
  assert.match(readFileSync('dist/_redirects', 'utf8'), /^\/about\/? \/ 301$/m);
});
```

- [ ] **Step 2:** Run `npm run build && npm test`. Expected: both FAIL.
- [ ] **Step 3:** Remove Home's icon row (`nav.desk98`), the `.col98` wrapper and their CSS. In the drag script, the top limit becomes `0 - top`: there is no bar any more.
- [ ] **Step 4:** Build the About window in `index.astro`: a 200px left column (grapes at 192px, `image-rendering:pixelated`, then the four links) and a right column (`h1.mag`, Welcome text, the Projects bio without its opening "I'm an electrical engineering student…" sentence, the contact line from `about.astro`, then `<fieldset><legend>Credits</legend>`). One column at 720px and under, grapes first. Text is left-aligned.
- [ ] **Step 5:** Remove the stretch rules for `.np98` (`contain:size`, `top:90px`, `margin-bottom:70px`). Give it `width:200px`, square cover, bottom-aligned with About. It may wrap below when there isn't room.
- [ ] **Step 6:** Delete `about.astro` and add `/about / 301` and `/about/ / 301` to `_redirects`.
- [ ] **Step 7:** Run `npm run build && npm test`. Expected: PASS. Look at Home at 1280×800 and 390×844. Commit.

### Task 2: Projects, both versions, and no footer

**Files:** Create `src/components/ProjectsView.astro`, `src/pages/projects-b.astro`. Modify `src/pages/projects.astro`, `src/layouts/BaseLayout.astro`, `src/styles/site98.css`. Create `tests/projects.test.mjs`. Delete `src/components/Footer.astro`.

**Interfaces:** Produces `ProjectsView` prop `layout: 'folder' | 'windows'`. Both keep the ids `pj-icons`, `pj-details`, `pj-filter`, `pf-optout`, one `<article id={slug} data-tags>` per project, and the existing dialogs and script, so filtering, `#slug` links and case studies need no script changes.

- [ ] **Step 1:** Write the tests:

```js
for (const [path, windows] of [['projects', 0], ['projects-b', 6]])
  test(`${path} is complete`, () => {
    const h = page(path);
    assert.equal(h.match(/<article/g).length, 6);
    assert.equal((h.match(/<article class="window/g) ?? []).length, windows);
    assert.equal(h.match(/<dialog/g).length, 6);
    assert.equal(h.match(/id="pf-optout"/g).length, 1);
    assert.ok(!h.includes('I spent four years on ARVP'));
  });
test('no footer', () => { for (const p of ['', 'projects', 'posts', 'art']) assert.ok(!page(p).includes('<footer')); });
```

- [ ] **Step 2:** Run `npm run build && npm test`. Expected: the three new tests FAIL.
- [ ] **Step 3:** Move the body of `projects.astro` into `ProjectsView.astro`. `/projects/` renders `layout="folder"`, `/projects-b/` renders `layout="windows"`. Drop the bio block from both.
- [ ] **Step 4:** Version A: one `Window` holds the Filter/View row, a white `.sunken-panel` with the grid, the details table in the same place, then the notice. Each tile is picture, title, summary, with status and context in small text; the whole picture opens the case study. Two columns, one on phones. No `pop98` on the tiles.
- [ ] **Step 5:** Version B: the same controls and notice in a short window, then today's card windows and details window unchanged.
- [ ] **Step 6:** Move the opt-out markup and script out of `Footer.astro`, then delete it, its layout import and its CSS.
- [ ] **Step 7:** Run `npm run build && npm test`. Expected: PASS. In a browser, on both routes: filter to RF, switch to Details, open `#seamor`, press "Don't count me" and reload (it stays off). Commit.

### Task 3: Desktop icons replace the bar

**Files:** Create `src/components/DesktopIcons.astro`, `tests/icons.test.mjs`. Modify `src/layouts/BaseLayout.astro`, `src/styles/site98.css`. Delete `src/components/Taskbar.astro`.

**Interfaces:** Produces `<nav class="desk98" aria-label="site">` before `<main>`, with `a[data-icon]` values `/`, `/projects/`, `/posts/`, `/art/` and the resume link (`class="resume"`, no `data-icon`). The current page has `aria-current="page"`. `/projects-b/` counts as Projects, `/posts/<id>/` as Posts. The nav gets class `home` on `/`.

- [ ] **Step 1:** Write the tests:

```js
test('every page has the icons and no taskbar', () => {
  for (const [p, cur] of [['', '/'], ['projects', '/projects/'], ['posts/udev-rules', '/posts/'], ['art', '/art/']]) {
    const h = page(p);
    assert.ok(!h.includes('taskbar') && !h.includes('startmenu'));
    assert.equal(h.match(/data-icon=/g).length, 4);
    assert.match(h, new RegExp(`<a[^>]*data-icon="${cur}"[^>]*aria-current="page"`));
    assert.ok(h.includes('class="resume"'));
  }
});
```

- [ ] **Step 2:** Run `npm run build && npm test`. Expected: FAIL.
- [ ] **Step 3:** Build the component. It must import `resumebutton.js` and `analytics.js`, which only `Taskbar` loads today. Write its CSS from scratch: Task 1 removes the old `.desk98` rules.
- [ ] **Step 4:** Computer layout: nav `position:fixed` at the left, inside `env(safe-area-inset-left)`, icons 64px. `.wrap98` keeps at least 104px clear on the left and is still centred when there's room. With `max-height:520px`, icons are 32px. The current icon's label is navy with a dotted outline.
- [ ] **Step 5:** Phone layout: `.desk98.home` is one row of five above About (32px icons at 360px wide and under); `.desk98:not(.home)` is hidden. `main > .window > .title-bar` is `position:sticky; top:0`, padded for `env(safe-area-inset-top)`, and its Close button gets a 44px tap area from a pseudo-element.
- [ ] **Step 6:** Delete the bar's CSS, the start menu's CSS, the `-50vh` body offset that only served `.taskbar::before`, the iOS `.taskbar` rules and `margin-top:46px`.
- [ ] **Step 7:** Run `npm run build && npm test`. Expected: PASS. In a browser: at 1280×800, 1024×768 and 844×390, no icon overlaps `main > *` or leaves the screen; at 390×844, scroll to the bottom of `/posts/udev-rules/` and tap X, which lands on Home; with `?aa_debug` and a stubbed `/api/track`, a request is sent; hovering Resume.pdf calls the Overleaf URL. Commit.

### Task 4: Minimize and open

**Files:** Create `src/scripts/windows.js`. Modify `src/layouts/BaseLayout.astro`, `src/components/Window.astro`, `src/styles/site98.css`.

**Interfaces:** Consumes `a[data-icon]`. Sets `--close-x/-y` and `--open-x/-y` (px, relative to `main`) and class `nav98` on `<html>`.

- [ ] **Step 1:** The X currently uses `location.href`, a full reload that skips animations. Make it call `navigate()` from `astro:transitions/client` through one delegated listener on `[data-href]`.
- [ ] **Step 2:** On `astro:before-preparation`, use the event's `from` and `to` paths, not the click, so Back works. Find each path's icon with the same matching as Task 3 and record its centre. If the icon isn't visible yet (phone, returning Home), measure it on `astro:after-swap`. With no icon at all, use the bottom centre of the screen.
- [ ] **Step 3:** Set the variables both before the swap and on `astro:after-swap`, because Astro clears `<html>` attributes during the swap.
- [ ] **Step 4:** Add keyframes `desk-close` (0.2s, to `scale(.05)` and transparent) and `desk-open` (0.25s, starting after 0.2s), each holding `transform-origin` at its variables, and use them in the layout's `win98` animation. Name `main` `win98` and `.desk98` `desk98` for transitions, so the icons stay still. Stop the `win98` group from morphing between page heights. `win98-open` stays for the first visit, project cards and filtering; Home's windows skip it under `html.nav98`.
- [ ] **Step 5:** Verify in Chromium and WebKit by stepping frames at 0, 100, 200, 300 and 450ms for: Home→Posts, Posts→Art while scrolled, X, browser Back, 404→Home, and phone Posts→Home. The old window must end on its own icon and the new one start on its own. With reduced motion, the page changes at once. Commit.

### Task 5: Posts read as email

**Files:** Modify `src/layouts/MDPostLayout.astro`, `src/styles/site98.css`. Create `tests/post.test.mjs`.

- [ ] **Step 1:** Write the test:

```js
test('a post opens as an email', () => {
  const h = page('posts/udev-rules');
  for (const s of ['From:', 'Subject:', 'Date:', '2024-03-23']) assert.ok(h.includes(s), s);
});
```

- [ ] **Step 2:** Run `npm run build && npm test`. Expected: FAIL.
- [ ] **Step 3:** Add a `<dl class="mailhead98">` with the author, title and date, then the description and post inside a white sunken area. Text stays at most 80ch wide. "Back to posts" stays below.
- [ ] **Step 4:** Run `npm run build && npm test`. Expected: PASS. Check every post for images, code blocks and video at 1280 and 390 wide. Commit.

### Task 6: Art opens in an image viewer window

**Files:** Modify `src/pages/art.astro`, `src/scripts/viewer.js`, `src/styles/site98.css`. Create `tests/art.test.mjs`. Delete `src/styles/viewer.css`.

- [ ] **Step 1:** Write the test:

```js
test('art viewer is a 98 dialog', () => assert.match(page('art'), /<dialog[^>]*id="viewer"[^>]*class="window dlg98/));
```

- [ ] **Step 2:** Run `npm run build && npm test`. Expected: FAIL.
- [ ] **Step 3:** Replace the overlay with `<dialog id="viewer" class="window dlg98 pic98">`: the piece's id in the title bar, the picture in a sunken frame scaled to fit, then date and description. It opens with `showModal()`, which also handles Escape. Keep arrow-key stepping in date order, the WebP fallback, and closing by X or backdrop.
- [ ] **Step 4:** Close it on `astro:before-swap`, as Projects does.
- [ ] **Step 5:** Run `npm run build && npm test`. Expected: PASS. In a browser: open a tall and a wide picture at 1280×800 and 390×844 (each fully visible), step with arrows under the Photos filter, close all three ways, then press Back with one open and click an icon. Commit.

### Task 7: iPhone pass

**Files:** Modify `src/scripts/tail.js` (comments now say "end of the page") and `src/styles/site98.css` if a check fails.

- [ ] **Step 1:** Boot `arysite-rig` and test a copy of `dist` with a red `html` background, using the scripts in `~/.cache/arysite-ios-rig/` (fix their old scratch paths in a copy).
- [ ] **Step 2:** On Home, Projects, Posts and Art: hard repeated flicks to the bottom stop once without shaking; no red strip shows at the bottom; pulling down at the top shows no red; the pinned title bar doesn't vanish while the page glides back. If it does, use `position:fixed` for it on iOS, as the bar did.
- [ ] **Step 3:** Repeat on its side. Commit any fixes. This isn't done until Ary has tried it on a real phone.

### Task 8: Ary picks a Projects version

- [ ] **Step 1:** Give Ary both local links, `/projects/` and `/projects-b/`, with screenshots at computer and phone size.
- [ ] **Step 2:** After the choice, delete the losing branch of `ProjectsView`, its CSS, the `layout` prop, `projects-b.astro`, and `/projects-b/` from the icon matching and tests. The winner lives at `/projects/`.
- [ ] **Step 3:** Run `npm run build && npm test`. Expected: PASS, and `dist/projects-b` doesn't exist. Commit, then ask Ary before pushing or merging.
