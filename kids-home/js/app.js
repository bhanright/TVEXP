/*
 * Kids Home: a kid-safe launcher for webOS TVs.
 *
 * Modes: home (tiles), game (a game in the full-screen frame),
 * pin (grown-ups PIN gate) and settings (grown-ups menu).
 *
 * Written for the Chromium 68 engine in webOS 5 (2020 TVs): ES2017 at most,
 * no optional chaining or nullish coalescing, no build step.
 */
(function () {
  'use strict';

  var CONFIG = window.KIDS_HOME_CONFIG;

  var KEY = {
    LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, ENTER: 13,
    BACK: 461, ESC: 27, BACKSPACE: 8
  };

  var STORE = {
    hidden: 'kidshome.hidden',
    pin: 'kidshome.pin',
    sound: 'kidshome.sound'
  };

  var PIN_IDLE_MS = 20000;
  var PIN_LOCKOUT_MS = 30000;
  var PIN_MAX_TRIES = 3;

  // ---------- Storage ----------
  function load(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function save(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full or blocked */ }
  }

  var state = {
    mode: 'home',
    hidden: load(STORE.hidden, []),
    rows: [],          // arrays of tile elements, one per visible shelf
    row: 0,
    col: 0,
    onParentButton: false,
    pin: { entry: '', purpose: 'unlock', newPin: '', tries: 0, lockedUntil: 0, idleTimer: null, focus: 0, keys: [] },
    settings: { items: [], focus: 0 },
    toastTimer: null
  };

  Sound.setEnabled(load(STORE.sound, true));

  function $(id) { return document.getElementById(id); }

  // ---------- Scale the 1920x1080 stage to the window (the TV is already 1920x1080) ----------
  function fitStage() {
    var stage = $('stage');
    var scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    var x = (window.innerWidth - 1920 * scale) / 2;
    var y = (window.innerHeight - 1080 * scale) / 2;
    stage.style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')';
  }

  // ---------- Toast ----------
  function toast(main, detail, ms) {
    var el = $('toast');
    el.innerHTML = '';
    el.appendChild(document.createTextNode(main));
    if (detail) {
      var small = document.createElement('small');
      small.textContent = detail;
      el.appendChild(small);
    }
    el.classList.remove('hidden');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { el.classList.add('hidden'); }, ms || 3500);
  }
  function hideToast() {
    clearTimeout(state.toastTimer);
    $('toast').classList.add('hidden');
  }

  // ---------- Building tiles ----------
  function isHidden(item) { return state.hidden.indexOf(item.key) !== -1; }

  function makeTile(item, kind) {
    var tile = document.createElement('button');
    tile.className = 'tile';
    tile.style.background = item.color || '#888';
    tile.setAttribute('aria-label', item.name);
    tile.setAttribute('tabindex', '-1');

    var art = document.createElement('div');
    art.className = 'art';
    if (item.image) {
      var img = document.createElement('img');
      img.src = item.image;
      img.alt = '';
      art.appendChild(img);
    } else {
      art.innerHTML = window.kidsIcon(item.icon);
    }
    tile.appendChild(art);

    var name = document.createElement('div');
    name.className = 'name';
    name.textContent = item.name;
    tile.appendChild(name);

    tile._item = item;
    tile._kind = kind;

    tile.addEventListener('mouseover', function () {
      if (state.mode === 'home') focusTile(tile._row, tile._col, true);
    });
    tile.addEventListener('click', function () {
      if (state.mode !== 'home') return;
      focusTile(tile._row, tile._col, true);
      activate(tile);
    });
    return tile;
  }

  function buildHome() {
    var shelves = [
      { shelf: $('shelf-watch'), container: $('tiles-watch'), items: CONFIG.apps, kind: 'app' },
      { shelf: $('shelf-games'), container: $('tiles-games'), items: CONFIG.games, kind: 'game' }
    ];
    state.rows = [];

    shelves.forEach(function (s) {
      s.container.innerHTML = '';
      var visible = s.items.filter(function (item) { return !isHidden(item); });
      s.shelf.classList.toggle('hidden', visible.length === 0);
      if (!visible.length) return;
      var row = visible.map(function (item) { return makeTile(item, s.kind); });
      var rowIndex = state.rows.length;
      row.forEach(function (tile, col) {
        tile._row = rowIndex;
        tile._col = col;
        s.container.appendChild(tile);
      });
      state.rows.push(row);
    });

    // Vertically center the shelves in the space above the hills.
    var home = $('home');
    var height = state.rows.length * 456;
    home.style.top = Math.max(60, Math.round((1040 - height) / 2)) + 'px';

    state.row = Math.min(state.row, Math.max(0, state.rows.length - 1));
    state.col = state.rows.length ? Math.min(state.col, state.rows[state.row].length - 1) : 0;
    state.onParentButton = !state.rows.length;
    renderHomeFocus();
  }

  // ---------- Home focus and navigation ----------
  function renderHomeFocus() {
    state.rows.forEach(function (row, r) {
      row.forEach(function (tile, c) {
        tile.classList.toggle('focused', !state.onParentButton && r === state.row && c === state.col);
      });
    });
    $('parent-button').classList.toggle('focused', state.onParentButton);
  }

  function focusTile(row, col, quiet) {
    var changed = state.onParentButton || row !== state.row || col !== state.col;
    state.onParentButton = false;
    state.row = row;
    state.col = col;
    renderHomeFocus();
    if (changed && !quiet) Sound.move();
  }

  function currentTile() {
    if (state.onParentButton || !state.rows.length) return null;
    return state.rows[state.row][state.col];
  }

  function bump() {
    var tile = currentTile();
    Sound.bump();
    if (!tile) return;
    tile.classList.remove('bump');
    void tile.offsetWidth; // restart the animation
    tile.classList.add('bump');
  }

  function moveHome(dx, dy) {
    if (state.onParentButton) {
      if (dy > 0 || dx < 0) {
        if (!state.rows.length) return;
        state.row = 0;
        state.col = state.rows[0].length - 1;
        focusTile(0, state.col);
      } else {
        Sound.bump();
      }
      return;
    }
    if (dx) {
      var nextCol = state.col + dx;
      if (nextCol < 0 || nextCol >= state.rows[state.row].length) return bump();
      return focusTile(state.row, nextCol);
    }
    var nextRow = state.row + dy;
    if (nextRow < 0) {
      state.onParentButton = true;
      renderHomeFocus();
      Sound.move();
      return;
    }
    if (nextRow >= state.rows.length) return bump();
    focusTile(nextRow, Math.min(state.col, state.rows[nextRow].length - 1));
  }

  function activate(tile) {
    if (!tile) return;
    tile.classList.add('pressed');
    setTimeout(function () { tile.classList.remove('pressed'); }, 180);
    Sound.select();
    if (tile._kind === 'game') openGame(tile._item);
    else launchApp(tile._item);
  }

  // ---------- Launching TV apps ----------
  function launchApp(app) {
    toast('Opening ' + app.name + '…');
    Luna.launchApp(app.id, app.params, function (result) {
      if (result.simulated) {
        toast('Preview mode: this would open ' + app.name, 'App ID: ' + app.id + '. Apps only open on the TV.', 4000);
        return;
      }
      if (!result.returnValue) {
        Sound.oops();
        toast('Uh oh! ' + app.name + ' didn’t open.',
          'Grown-ups: check the app is installed and its ID in config.js (' + app.id + '). ' +
          (result.errorText || ''), 7000);
      }
    });
  }

  // ---------- Games ----------
  function openGame(game) {
    state.mode = 'game';
    hideToast();
    var frame = $('game-frame');
    $('game-layer').classList.remove('hidden');
    frame.onload = function () {
      try { frame.contentWindow.focus(); } catch (e) { /* cross-origin focus is allowed; ignore if not */ }
    };
    frame.src = game.url;
  }

  function closeGame() {
    if (state.mode !== 'game') return;
    var frame = $('game-frame');
    frame.onload = null;
    frame.src = 'about:blank';
    $('game-layer').classList.add('hidden');
    state.mode = 'home';
    window.focus();
    renderHomeFocus();
  }

  window.addEventListener('message', function (event) {
    var data = event.data;
    if (data && data.kidsHome === 'exit') closeGame();
  });

  // ---------- Grown-ups PIN gate ----------
  var PIN_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', 'Cancel'];

  function currentPin() { return String(load(STORE.pin, CONFIG.defaultPin || '1234')); }

  function buildPinPad() {
    var pad = $('pin-pad');
    pad.innerHTML = '';
    state.pin.keys = PIN_KEYS.map(function (label, i) {
      var key = document.createElement('button');
      key.className = 'pin-key' + (label.length > 1 ? ' small' : '');
      key.textContent = label;
      key.setAttribute('tabindex', '-1');
      key.addEventListener('mouseover', function () { state.pin.focus = i; renderPinFocus(); });
      key.addEventListener('click', function () { state.pin.focus = i; renderPinFocus(); pressPinKey(label); });
      pad.appendChild(key);
      return key;
    });
  }

  function openPin(purpose) {
    state.mode = 'pin';
    state.pin.purpose = purpose || 'unlock';
    state.pin.entry = '';
    state.pin.focus = 0;
    $('pin-layer').classList.remove('hidden');
    var hint = 'Enter your PIN';
    if (purpose === 'new') hint = 'Enter a new 4-digit PIN';
    if (purpose === 'confirm') hint = 'Enter the new PIN again';
    if (purpose === 'unlock' && currentPin() === (CONFIG.defaultPin || '1234')) {
      hint = 'Enter your PIN (still the default, ' + currentPin() + '. Change it in settings.)';
    }
    $('pin-hint').textContent = hint;
    renderPinDots();
    renderPinFocus();
    resetPinIdle();
  }

  function closePin() {
    clearTimeout(state.pin.idleTimer);
    $('pin-layer').classList.add('hidden');
  }

  function resetPinIdle() {
    clearTimeout(state.pin.idleTimer);
    state.pin.idleTimer = setTimeout(function () {
      if (state.mode === 'pin') { closePin(); goHome(); }
    }, PIN_IDLE_MS);
  }

  function renderPinDots() {
    var dots = $('pin-dots').children;
    for (var i = 0; i < dots.length; i++) dots[i].classList.toggle('filled', i < state.pin.entry.length);
  }

  function renderPinFocus() {
    state.pin.keys.forEach(function (key, i) { key.classList.toggle('focused', i === state.pin.focus); });
  }

  function movePin(dx, dy) {
    var col = state.pin.focus % 3 + dx;
    var row = Math.floor(state.pin.focus / 3) + dy;
    if (col < 0 || col > 2 || row < 0 || row > 3) return Sound.bump();
    state.pin.focus = row * 3 + col;
    renderPinFocus();
    Sound.move();
  }

  function pinFail(message) {
    var dots = $('pin-dots');
    Sound.oops();
    dots.classList.remove('shake');
    void dots.offsetWidth;
    dots.classList.add('shake');
    state.pin.entry = '';
    renderPinDots();
    $('pin-hint').textContent = message;
  }

  function pressPinKey(label) {
    resetPinIdle();
    if (label === 'Cancel') {
      closePin();
      if (state.pin.purpose === 'unlock') goHome(); else openSettings();
      return;
    }
    if (label === 'Clear') {
      state.pin.entry = '';
      renderPinDots();
      return;
    }
    if (Date.now() < state.pin.lockedUntil) {
      $('pin-hint').textContent = 'Too many tries. Wait a moment and try again.';
      return Sound.bump();
    }
    if (state.pin.entry.length >= 4) return;
    state.pin.entry += label;
    Sound.move();
    renderPinDots();
    if (state.pin.entry.length === 4) setTimeout(submitPin, 150);
  }

  function submitPin() {
    var entry = state.pin.entry;
    if (state.pin.purpose === 'unlock') {
      if (entry === currentPin()) {
        state.pin.tries = 0;
        closePin();
        openSettings();
      } else {
        state.pin.tries += 1;
        if (state.pin.tries >= PIN_MAX_TRIES) {
          state.pin.tries = 0;
          state.pin.lockedUntil = Date.now() + PIN_LOCKOUT_MS;
          pinFail('Too many tries. Wait 30 seconds.');
        } else {
          pinFail('That’s not it. Try again.');
        }
      }
    } else if (state.pin.purpose === 'new') {
      state.pin.newPin = entry;
      openPin('confirm');
    } else if (state.pin.purpose === 'confirm') {
      if (entry === state.pin.newPin) {
        save(STORE.pin, entry);
        closePin();
        openSettings();
        toast('PIN changed.');
      } else {
        pinFail('Those didn’t match. Enter a new PIN.');
        state.pin.purpose = 'new';
      }
    }
  }

  // ---------- Grown-ups settings ----------
  function settingRow(label, stateText, stateClass, action) {
    return { label: label, stateText: stateText, stateClass: stateClass, action: action };
  }

  function buildSettingsItems() {
    var items = [];
    items.push({ section: 'Watch & Listen tiles' });
    CONFIG.apps.forEach(function (app) {
      var shown = !isHidden(app);
      items.push(settingRow(app.name, shown ? 'Shown' : 'Hidden', shown ? 'on' : 'off', function () { toggleHidden(app.key); }));
    });
    items.push({ section: 'Games' });
    CONFIG.games.forEach(function (game) {
      var shown = !isHidden(game);
      items.push(settingRow(game.name, shown ? 'Shown' : 'Hidden', shown ? 'on' : 'off', function () { toggleHidden(game.key); }));
    });
    items.push({ section: 'Grown-ups' });
    items.push(settingRow('Sounds', Sound.isEnabled() ? 'On' : 'Off', Sound.isEnabled() ? 'on' : 'off', function () {
      Sound.setEnabled(!Sound.isEnabled());
      save(STORE.sound, Sound.isEnabled());
    }));
    items.push(settingRow('Change PIN', '', '', function () { closeSettings(); openPin('new'); return 'left'; }));
    items.push(settingRow('Close Kids Home (back to the LG home screen)', '', '', function () { window.close(); }));
    items.push(settingRow('Done', '', '', function () { closeSettings(); goHome(); return 'left'; }));
    return items;
  }

  function toggleHidden(key) {
    var i = state.hidden.indexOf(key);
    if (i === -1) state.hidden.push(key); else state.hidden.splice(i, 1);
    save(STORE.hidden, state.hidden);
  }

  function openSettings() {
    state.mode = 'settings';
    $('settings-layer').classList.remove('hidden');
    renderSettings();
  }

  function closeSettings() {
    $('settings-layer').classList.add('hidden');
    buildHome();
  }

  function renderSettings() {
    var list = $('settings-list');
    var items = buildSettingsItems();
    state.settings.items = items;
    // keep focus on a selectable row
    if (state.settings.focus >= items.length || items[state.settings.focus].section) {
      state.settings.focus = firstSelectable(items, 0, 1);
    }
    list.innerHTML = '';
    var focusedEl = null;
    items.forEach(function (item, i) {
      var el = document.createElement('button');
      el.setAttribute('tabindex', '-1');
      if (item.section) {
        el.className = 'setting section';
        el.textContent = item.section;
      } else {
        el.className = 'setting' + (i === state.settings.focus ? ' focused' : '');
        el.appendChild(document.createTextNode(item.label));
        if (item.stateText) {
          var s = document.createElement('span');
          s.className = 'state ' + item.stateClass;
          s.textContent = item.stateText;
          el.appendChild(s);
        }
        el.addEventListener('mouseover', function () {
          if (state.settings.focus !== i) { state.settings.focus = i; renderSettings(); }
        });
        el.addEventListener('click', function () { state.settings.focus = i; runSetting(); });
        if (i === state.settings.focus) focusedEl = el;
      }
      list.appendChild(el);
    });
    if (focusedEl) {
      var top = focusedEl.offsetTop - list.offsetTop;
      if (top < list.scrollTop) list.scrollTop = Math.max(0, top - 54);
      else if (top + focusedEl.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = top + focusedEl.offsetHeight - list.clientHeight + 10;
      }
    }
  }

  function firstSelectable(items, start, step) {
    for (var i = start; i >= 0 && i < items.length; i += step) if (!items[i].section) return i;
    return -1;
  }

  function moveSettings(dy) {
    var next = firstSelectable(state.settings.items, state.settings.focus + dy, dy);
    if (next === -1) return Sound.bump();
    state.settings.focus = next;
    Sound.move();
    renderSettings();
  }

  function runSetting() {
    var item = state.settings.items[state.settings.focus];
    if (!item || item.section) return;
    Sound.select();
    var result = item.action();
    if (result !== 'left' && state.mode === 'settings') renderSettings();
  }

  // ---------- Mode changes ----------
  function goHome() {
    state.mode = 'home';
    renderHomeFocus();
  }

  // ---------- Keys ----------
  function isBack(code) { return code === KEY.BACK || code === KEY.ESC || code === KEY.BACKSPACE; }

  function digitFromKey(event) {
    var c = event.keyCode;
    if (c >= 48 && c <= 57) return String(c - 48);
    if (c >= 96 && c <= 105) return String(c - 96);
    return null;
  }

  document.addEventListener('keydown', function (event) {
    Sound.unlock();
    var code = event.keyCode;

    if (state.mode === 'game') {
      // Only reached if the game frame lost focus; Back still returns home.
      if (isBack(code)) { event.preventDefault(); closeGame(); }
      return;
    }

    if (state.mode === 'pin') {
      event.preventDefault();
      var digit = digitFromKey(event);
      if (digit !== null) return pressPinKey(digit);
      if (isBack(code)) return pressPinKey('Cancel');
      if (code === KEY.LEFT) return movePin(-1, 0);
      if (code === KEY.RIGHT) return movePin(1, 0);
      if (code === KEY.UP) return movePin(0, -1);
      if (code === KEY.DOWN) return movePin(0, 1);
      if (code === KEY.ENTER) return pressPinKey(PIN_KEYS[state.pin.focus]);
      return;
    }

    if (state.mode === 'settings') {
      event.preventDefault();
      if (isBack(code)) { closeSettings(); goHome(); return; }
      if (code === KEY.UP) return moveSettings(-1);
      if (code === KEY.DOWN) return moveSettings(1);
      if (code === KEY.ENTER) return runSetting();
      return;
    }

    // home
    if (isBack(code)) {
      // Kids can't leave from here. Grown-ups use the lock button.
      event.preventDefault();
      return bump();
    }
    if (code === KEY.LEFT) { event.preventDefault(); return moveHome(-1, 0); }
    if (code === KEY.RIGHT) { event.preventDefault(); return moveHome(1, 0); }
    if (code === KEY.UP) { event.preventDefault(); return moveHome(0, -1); }
    if (code === KEY.DOWN) { event.preventDefault(); return moveHome(0, 1); }
    if (code === KEY.ENTER) {
      event.preventDefault();
      if (state.onParentButton) return openPin('unlock');
      return activate(currentTile());
    }
  });

  // ---------- Startup ----------
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-icon]'), function (el) {
      el.innerHTML = window.kidsIcon(el.getAttribute('data-icon'));
    });

    var parentButton = $('parent-button');
    parentButton.addEventListener('mouseover', function () {
      if (state.mode !== 'home') return;
      state.onParentButton = true;
      renderHomeFocus();
    });
    parentButton.addEventListener('click', function () {
      if (state.mode === 'home') openPin('unlock');
    });

    buildPinPad();
    buildHome();
    fitStage();
    window.addEventListener('resize', fitStage);

    // Coming back from YouTube, Disney+ and so on: clear any "Opening…" message.
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) hideToast();
    });
    // webOS sends this when the app is launched again while already running.
    document.addEventListener('webOSRelaunch', function () {
      hideToast();
      if (state.mode === 'game') closeGame();
    });
  }

  init();
})();
