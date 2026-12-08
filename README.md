# Kids Home

A kid-safe home screen for LG webOS TVs. It shows big picture tiles for the
approved apps and for games we make ourselves. Grown-up settings sit behind a
PIN.

Built for and tested against the limits of a **2020 LG 75NANO90UNA (webOS 5.6)**.
It should also work on newer LG TVs.

![Kids Home screenshot](docs/home.png)

## What's in it

| | |
|---|---|
| **Watch & Listen** | YouTube Kids, Disney+, PBS KIDS, Netflix, Spotify. Each tile opens the app. |
| **Games** | Bubble Pop, a toddler game where every button press pops a bubble. Games we make go on this shelf. |
| **Grown-ups (lock icon, top right)** | PIN-protected. Show or hide any tile, turn sounds off, change the PIN, close Kids Home. The default PIN is **1234**. Change it right away. |
| **Remote** | Arrows and OK, or the Magic Remote pointer. Back does nothing on the home screen, so kids can't wander out, and inside a game it returns home. |

## Know the limits

A regular webOS app can't replace LG's own home screen. **The Home button on the
remote always goes to LG's launcher**, Kids Home can't start by itself when the
TV turns on, and Developer Mode (needed to install it) has to be renewed every
50 hours. [docs/INSTALL.md](docs/INSTALL.md) explains how to work around each
one, including LG's built-in **app locks**, which close off everything Kids
Home doesn't show.

## Repo layout

```
kids-home/                 the webOS app (this folder is what gets packaged)
  appinfo.json             app manifest
  index.html, css/, js/    the dashboard
  js/config.js             <- the approved apps and games: edit this
  games/shared/kids-game.js  Back-button helper every game includes
  games/bubble-pop/        first game
scripts/
  make-icons.js            regenerates icon.png / largeIcon.png
  keep-devmode-alive.sh    renews Developer Mode daily (optional)
docs/
  INSTALL.md               step-by-step install on the TV
  ADDING-GAMES.md          how to add a game, including Unity/Godot web exports
```

## Commands

```bash
npm install          # LG's webOS CLI tools and ESLint
npm run lint         # checks the code only uses JavaScript the TV supports (ES2017)
npm run package      # builds dist/com.family.kidshome_0.1.0_all.ipk
npm run tv:install   # installs it on the TV (after the setup in docs/INSTALL.md)
npm run tv:launch
npm run tv:apps      # lists running apps: use this to find app IDs for config.js
npm run tv:debug     # opens Chrome DevTools attached to the app on the TV
```

To try it without a TV, open `kids-home/index.html` in Chrome. App tiles show a
"preview mode" message instead of launching.
