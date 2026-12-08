# Adding a game

Every game is a web page in its own folder under `kids-home/games/`. Kids Home
opens it full screen; the Back button returns to the dashboard.

## Steps

1. Put the game in `kids-home/games/<game-name>/`, with an `index.html`.
2. Add this line to that `index.html`, before the game's own scripts:

   ```html
   <script src="../shared/kids-game.js"></script>
   ```

   It makes Back (and Esc on a keyboard) return to the dashboard. The game can
   also call `KidsGame.exit()` itself, for example from a "home" button.
3. Add a tile in `kids-home/js/config.js`:

   ```js
   games: [
     { key: 'bubble-pop', name: 'Bubble Pop', url: 'games/bubble-pop/index.html', icon: 'bubbles', color: '#8f5bff' },
     { key: 'my-game',    name: 'My Game',    url: 'games/my-game/index.html',    image: 'games/my-game/tile.png', color: '#ff8a3d' }
   ]
   ```

   `image` is a square PNG (360x360 or larger). Leave it out to use one of the
   built-in pictograms (`icon`).
4. `npm run lint && npm run package && npm run tv:install`.

## Rules the TV imposes (webOS 5, 2020 models)

- **JavaScript up to ES2017** for hand-written code: no `?.`, `??`, optional
  `catch` bindings or class fields. `npm run lint` checks the `kids-home` folder.
  It doesn't check engine exports, which are minified, so test those on the TV.
- **1920x1080.** Draw at that size; the TV doesn't go higher for web apps.
- **Remote keys:** arrows 37–40, OK 13, Back 461 (taken by `kids-game.js`).
  The colored buttons are red 403, green 404, yellow 405 and blue 406.
- **Magic Remote pointer** arrives as normal mouse events (`mousemove`, `click`).
- **Sound** can only start after the first key press or click.
- **Performance** is closer to a budget phone than a PC. Keep particle counts
  low and test on the TV early.

## Porting Android games

| Engine | How |
|---|---|
| **Unity** | File → Build Settings → **Web** (WebGL). Use a small template, compression **Disabled** or **Gzip**, and add the `kids-game.js` script tag to the exported `index.html`. Unity 6 web builds need WebGL 2. Whether this TV supports it is unconfirmed, so test early. |
| **Godot 3** | Export → HTML5. Add the script tag to the exported HTML. |
| **Godot 4** | Export → Web with **Thread Support off** (Godot 4.3+). Add the script tag. |
| **Native Android (Kotlin/Java)** | Has to be rewritten as a web game. The art and sounds can be reused. |

For toddlers (ages 2 and 4): make every button do something fun, use big
targets, no reading, no losing, and no menus the kids can get stuck in.
