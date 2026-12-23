# AlterX Interface v1.0

**Live:** https://alterx-interface-v1-0.vercel.app/ · The app: https://alterx-interface-v1-0.vercel.app/app/ · Sister site: https://alterx-brand-identity.vercel.app/

The website for the AlterX interface: the live app at `/app/`, and a guide to every part of it.

| Page | URL |
| --- | --- |
| Home | `/` |
| Live app, framed, with things to try | `/live/` |
| The app, full screen | `/app/` |
| Principles | `/principles/` |
| Screens (14, annotated, desktop and phone) | `/screens/` |
| Components (live, with copyable HTML and CSS) | `/components/` |
| Patterns (gates, delete with undo, hold, stop, refusals, empty states, budgets, record, shortcuts, tour) | `/patterns/` |
| Effects and motion | `/effects/` |
| Pixel bots (with sprite sheets and GIFs) | `/bots/` |
| Templates | `/templates/` |
| Sound | `/sound/` |
| Writing | `/writing/` |
| Tokens (CSS and JSON) | `/tokens/` |

It is a plain static site in `public/`: HTML, CSS and JS, no framework and no build step on the server.
Sister site: [AlterX brand identity](https://alterx-brand-identity.vercel.app/).

## Run it locally

```sh
node tools/serve.mjs        # http://localhost:4173
```

Any static server pointed at `public/` works too (`npx serve public`, `python3 -m http.server -d public`).

## How it is made

- `source/app/` is the app. `shell.html`, `style.css` and `app.js` are built into one file, `source/app/index.html`.
- `tools/build.mjs` builds the site into `public/`:
  - copies the app to `public/app/index.html`;
  - turns the app's `style.css` into `public/css/kit.css`, every rule scoped under `.kit`, so every component on the site is the app's own;
  - copies the bot, icon and sound code out of `app.js` into `public/js/engine.js`;
  - writes one page per section from `tools/pages.mjs`, `tools/p-components.mjs` and `tools/p-more.mjs`. The site's own CSS and JS are in `site-src/`.
- `tools/shoot.mjs` takes the screenshots of the app with Playwright (twice the pixels) and records where each numbered part is (`public/shots/`). The screens and their callouts are listed in `tools/screens.mjs`.
- `tools/sprites.mjs` draws every bot frame with the app's `botURL()` and makes the sprite sheets, GIFs and ZIP in `public/bots/sprites/` (needs Python with Pillow).
- `tools/test.mjs` checks every page and the app on desktop, tablet and phone: no console errors, no failed requests, no sideways scrolling, every demo works.

## Rebuild after changing the app

```sh
python3 source/app/build.py   # rebuild source/app/index.html from its sources
node tools/build.mjs          # rebuild the site, copy the app to /app/
node tools/shoot.mjs          # new screenshots (Playwright with Chromium)
node tools/sprites.mjs        # only if the bots changed
node tools/test.mjs           # test everything
```

Commit `public/` with your change: Vercel serves it as it is.

## Deploy on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import this GitHub repository.
2. Leave the settings as they are. `vercel.json` says there is no framework and the site is in `public/`.
3. Deploy. Every push to `main` deploys again.

The app is then at `https://<your-project>.vercel.app/app/`.
