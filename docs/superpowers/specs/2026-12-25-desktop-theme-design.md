# Desktop theme: design

> Changed while building: Projects kept the folder and `/projects-b/` is gone; the window is "About", with a Credits tab; the posts filter became a sort on Received; every window drags on computers.

## Why

Feedback on the site: "I can't really tell what thing you're attempting to emulate. Posts is Emails, Art is an Image
Board, Home and Projects are...?" The site is a Windows 98 desktop, but only Posts commits to being a program. The top bar
is a website menu dressed as a taskbar, and Ary doesn't like how it looks.

**Goal:** a visitor can say what every page is. Each page is one program, opened from a desktop icon.

**Not goals:** dark FL Studio styling, draggable icons, a clock, working minimize/maximize buttons, new filler UI.
**It has failed if** someone can't find their way around on a phone, or the iPhone scroll fixes come undone.

## Decided by Ary

- Home becomes more of a bio, laid out like FL Studio's About page, with the grapes and the Welcome text.
- The Contact/About page goes. The footer goes, and its links move into the Home window.
- No navigation bar. Bigger icons down the left. Switching pages minimizes the old window, then opens the new one.
- On phones, closing a window (X) returns to the desktop.
- Build both versions of Projects, then choose.

## Pages

| Page | Program | Title-bar icon |
|---|---|---|
| Home | "About Aryan" box | grapes |
| Projects | folder | `projects_folder.png` |
| Posts | mail program; a post is an opened email | `folder.png` (Ary's choice) |
| Art | picture folder; a picture opens in an image viewer window | `frame_web-0.png` |
| Now Playing, 404 | small windows | none (grapes are Ary's alone) |

**Home.** Grapes on the left with Email, LinkedIn, GitHub and Letterboxd below. On the right: the "AryaN" heading, the
Welcome text, the bio now on Projects, the contact line, and a Credits box (gibson, 98.css, site source). The words are
Ary's existing ones, moved. Now Playing keeps a square cover and its natural height instead of matching the taller window.

**Projects, both versions.** The bio is gone (now on Home). Filter, Icons/Details and case studies work as today. The
visit-counting notice and "Don't count me" sit at the bottom of the Projects window.
- **A, folder** at `/projects/`: one window. Large thumbnails inside, each with its title and summary.
- **B, windows** at `/projects-b/`: a small Projects window with the controls, and each project in its own window as today.
- `/projects-b/` is temporary. The version not chosen is deleted before anything goes live.

**Posts.** An opened post gets From / Subject / Date lines above a white message area.

**Art.** The "art!" heading and filter stay. The black overlay becomes a 98 window with the picture, date and description.

## Getting around

- **Computer:** About, Projects, Posts, Art, Resume.pdf in a column fixed to the left edge. Icons are 64px, exactly double,
  so the pixel art stays crisp. The current page's icon is highlighted. The window never covers the column.
- **Phone (720px and under):** Home shows the same icons in one row. Other pages hide them and pin the title bar to the top,
  with an X that has a tap area of at least 44px.
- **Phone icon row goes above the About window**, not below it as first sketched: with the longer bio, icons below would
  start off-screen, and they are the only menu.
- **Phone on its side:** too short for five 64px icons, so the column uses 32px ones.
- **Switching:** the window shrinks into its own icon (0.2s), then the next grows from its icon (0.25s). Works for links, X and
  the browser's Back button. Off when the visitor has reduced motion set.
- Old `/about` links redirect to Home.

## Approaches considered

1. **Icons only (chosen).** One click from anywhere on a computer; authentic enough; nothing at the screen edges.
2. Icons plus a bottom taskbar. Most authentic, but adds a strip where the footer was and fights Safari's address bar.
3. Icons on Home only. Simplest, but every page change takes two steps. Used on phones, where a column won't fit.

## Left to the builder

Exact spacing and column widths, within the existing 98.css look.
