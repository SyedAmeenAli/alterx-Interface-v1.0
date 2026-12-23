# AlterX Interface v1.0 website: brief

Build a public website for the **AlterX interface**: the app itself, live, plus a complete design-system guide to every screen, component, pattern, effect, bot, template and sound. Deploy it to Vercel. Its sister site is the AlterX Brand Identity site (github.com/SyedAmeenAli/alterx-Brand-Identity-); link to it from the header and the footer.

## Leave out: no business content
No strategy, positioning, problem statement, manifesto, values, personas, audiences, research, roadmap, metrics, risks, pricing or market text. If a sentence explains *why the company exists* rather than *how the interface works*, it does not belong. Logo construction, photography and brand applications belong to the other site; only use the logo as it is.

## What is in this repository
- `source/app/`: the AlterX app ("AlterX Arcade"), one self-contained page. `index.html` is built from `shell.html` + `style.css` + `app.js` with `python3 source/app/build.py` (run from the repo root). Features: four templates (Arcade, Studio, Clay, Workspace; P key), ten animated 16×16 pixel bots with six moods, home with the request box, chat with plan and cost, runs list with filters, run map ("level") with the walking bot, gates (approve A / reject B), agents (on the team, recruit more), workflows, scoreboard, settings, guide (G key), guided tour, command palette (Ctrl K), keyboard shortcuts (? key), delete with undo, hold to reset, pixel effects and sounds. **Serve it as the live app and take screenshots from it; do not restyle it.** If you change it, change the sources and rebuild.
- `source/brand-book/`: reference. Chapter 09 "Interface" (`#p-product` in `index.html`) and Chapter 10 "App kit" (`appkit.css`, `appkit.js`) already document buttons, delete and danger, effects and motion, pixel bots, templates, tokens and sound with live demos. Reuse and expand that work. The bot drawing code (`BOTS`, `BOTANIM`, `botURL`) is in `source/app/app.js` between `const BOTS = {` and `/* one clock animates`, and is already bundled into `appkit.js`.
- `assets/`: fonts (Chillax, Switzer, Azeret Mono, Silkscreen, Pixelify Sans, Tiny5, Jersey 10), logo images, photos.

## Fixed rules (the owner is strict about these)
- Name: **AlterX**. Use the logo files as they are.
- Colours never change, on any page or template: page #191919, panel #1F1F1F, raised #252525, line #303030, strong line #4A4A4A, shadow #0C0C0C, muted #8A8A86, text #C9C9C6, ink / in progress #F4F4F2, **mint #35EFC0 is the only accent**, red #FF7A6B only for stop and delete, #141414 text on mint. **No yellow.** No gradients, glass, blur or glow (except the bots' eyes). The site itself is dark, like the app.
- Type: Silkscreen (pixel, capitals) for names, labels, tags and keycaps; Chillax for everything people read. Never a paragraph in pixels. No cursive.
- Everything is a block: 2px edges, hard shadows straight down, 9–12px corners.
- Motion moves in steps (`steps()`), never smooth curves, except the 6 s undo bar. Respect `prefers-reduced-motion`.
- Plain, exact English. Buttons say what happens ("Delete run"), never "OK".
- No "AI slop": no generic gradient heroes, sparkles, emoji, filler copy.

## Pages
1. **Home**: one sentence ("A control room for AI agents that plays like a game."), the ten bots animated, a big "Open the app" button, links to every section.
2. **Live app** (`/app/`): the full app, served from `source/app/index.html`. Also embed it in a framed page with a short "things to try" list (press P for templates, approve a gate, delete a run and undo it, hold to reset, run the tour).
3. **Principles**: pixel for names and Chillax for reading; mint means done or your turn; everything is a block; everything is on the record; one true sentence at the top of every screen.
4. **Screens**: Home, Chat with plan, Runs, Run map, Gate, Agents, Agent detail, Workflows, Scoreboard, Settings, Guide, Command palette, Tour. Real screenshots made with Playwright from the app (deviceScaleFactor 2), each with numbered callouts explaining every part, plus phone versions.
5. **Components**: buttons (primary, approve, secondary, ink, danger, hold to confirm, small, icon only, link, keycap, chip, options, switch, picker; every state; anatomy with measurements; do and don't), inputs and the request box, tags, stage tiles, cards, panels, the sidebar, toasts, tables, budget blocks, the command palette. Each one live, with its HTML and CSS shown and copyable.
6. **Patterns**: gates and approvals, delete with undo, hold to confirm, stop, refusals, empty states, cost and budgets, the run record, keyboard shortcuts (full table), the guided tour.
7. **Effects and motion**: every effect with a Play button, its timing, and where it is used; the timing table; reduced-motion rules.
8. **Pixel bots**: all ten with a mood switcher, each bot's own animation, how they are drawn (16×16 mirrored grid, nine colours), rules, and downloadable PNG sprite sheets and GIFs generated from `botURL`.
9. **Templates**: Arcade, Studio, Clay, Workspace side by side with screenshots, and a table of what changes (fonts, edges, corners, words, extras) and what never does (colour).
10. **Sound**: all ten sounds playable, with when each one plays.
11. **Writing**: the interface word list (Level/Run, Gate/Approval, Clear/Done…) and "say this, not that" for buttons, toasts and errors.
12. **Tokens**: CSS variables and JSON for colour, type, spacing, radius, shadow and motion, copyable.

## Build and quality bar
- Static site that Vercel serves with no setup: plain HTML/CSS/JS, or Vite (multi-page). Every page has its own URL. The app must be reachable at `/app/`. Works on phone, tablet and desktop.
- Test every page and the app with Playwright on desktop and phone: no console errors, no sideways scrolling, every demo works. Screenshot every page and look at each screenshot.
- README: what the site is, how to run it, how to rebuild the app, how to deploy.

## Deploy
Push to `main`. The live site is the Vercel project connected to this GitHub repository (the owner imports it once at vercel.com/new; after that every push to `main` deploys). Report the production URL and the `/app/` URL.
