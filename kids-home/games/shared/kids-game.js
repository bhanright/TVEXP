/*
 * Include this in any game page that runs inside Kids Home:
 *   <script src="../shared/kids-game.js"></script>
 *
 * It makes the remote's Back button (and Esc on a keyboard) return to the
 * dashboard, and gives the game KidsGame.exit() to leave on its own.
 * Works for hand-written games and for Unity or Godot web exports: add the
 * script tag to the exported index.html.
 */
(function () {
  'use strict';

  var BACK_KEYS = [461, 27];

  function exit() {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ kidsHome: 'exit' }, '*');
    } else {
      // Opened on its own (for example while testing in a desktop browser).
      window.history.back();
    }
  }

  // Capture phase, so Back still works if the game stops key events from bubbling.
  window.addEventListener('keydown', function (event) {
    if (BACK_KEYS.indexOf(event.keyCode) !== -1) {
      event.preventDefault();
      event.stopPropagation();
      exit();
    }
  }, true);

  window.KidsGame = { exit: exit };
})();
