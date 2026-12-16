# theglobalcanvas.news

Splash page for **theglobalcanvas.news**, a news site orchestrated by AI. Built with [Effect UI](https://effect.website) (`effect/ui`, the Elm-style component framework that ships inside the `effect` package), Vite and Tailwind CSS v4, in a [moon](https://moonrepo.dev) monorepo.

```text
apps/web/        the site (moon project `web`)
packages/        shared packages, when there are some
.moon/           moon workspace
wrangler.jsonc   Cloudflare Worker serving apps/web/dist
```

Tasks live in each project's `moon.yml`. The scripts of the root
`package.json` are shortcuts: `pnpm build` runs `moon run web:build`. moon
skips a task whose inputs have not changed.

## Features

- Dark / light mode (defaults to the system preference, remembered in `localStorage`, no flash on load)
- English / French (defaults to the browser language, remembered in `localStorage`)
- Typewriter wordmark: click `theglobalcanvas.news_` to loop erase/type; click again to rewind
- Pause / play button that eases animations back to rest instead of freezing them

## Getting started

```bash
pnpm install
pnpm dev
```

## Scripts

| Command          | What it does                           |
| ---------------- | -------------------------------------- |
| `pnpm dev`       | Dev server with hot reload             |
| `pnpm build`     | Production build into `apps/web/dist/` |
| `pnpm preview`   | Serve the production build             |
| `pnpm test`      | Story, Scene and Play tests            |
| `pnpm typecheck` | TypeScript check                       |
| `pnpm lint`      | oxlint + Effect rules                  |
| `pnpm format`    | oxfmt                                  |

## Layout

In `apps/web/`:

- `src/main.ts`: the `App` root component: Model, Messages, Commands, update, subscriptions, head, view
- `src/i18n.ts`: all EN / FR copy
- `src/preferences.ts`: theme and locale, read and persisted
- `src/typewriter.ts`: pure typewriter state machine for the wordmark
- `src/motion.ts`: settles and rewinds CSS animations on pause / play (Web Animations API)
- `src/styles.css`: theme tokens (light and dark) and keyframes
- `src/entry.ts`: reads the preferences and mounts `App` with `BrowserHost.mount`

## License

Copyright © 2026 Hafid HAFIDI.

The source code of this repository is free software, under the
[GNU Affero General Public License, version 3](./LICENSE) (`AGPL-3.0-only`).
You may use, study, share and modify it. In return, whatever you distribute,
and any modified version you run as a website for others, stays under the same
license, with its source code offered to its users.

The license covers the code. It gives no right to the name theglobalcanvas.news or to its
logo as a brand.
