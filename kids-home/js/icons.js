/*
 * Simple pictograms for tiles (viewBox 0 0 100 100). These are generic shapes,
 * not brand logos. To use real artwork instead, put a PNG in assets/ and set
 * "image": "assets/name.png" on the tile in config.js.
 */
(function () {
  'use strict';

  window.KIDS_ICONS = {
    play:
      '<rect x="10" y="22" width="80" height="56" rx="16" fill="#fff"/>' +
      '<path d="M42 36 L64 50 L42 64 Z" fill="#ff4e45"/>',

    castle:
      '<path d="M18 86 V46 h10 v-8 h8 v8 h8 V30 l6-14 6 14 v16 h8 v-8 h8 v8 h10 v40 Z" fill="#fff"/>' +
      '<path d="M43 86 v-16 a7 7 0 0 1 14 0 v16 Z" fill="#1f3f9e"/>' +
      '<path d="M76 18 l3 7 7 1 -5 5 1 7 -6-3 -6 3 1-7 -5-5 7-1 Z" fill="#ffe14d"/>',

    smile:
      '<circle cx="50" cy="50" r="38" fill="#fff"/>' +
      '<circle cx="37" cy="42" r="6" fill="#2bb673"/>' +
      '<circle cx="63" cy="42" r="6" fill="#2bb673"/>' +
      '<path d="M32 58 q18 18 36 0" stroke="#2bb673" stroke-width="7" fill="none" stroke-linecap="round"/>',

    letterN:
      '<path d="M28 14 h14 l16 44 V14 h14 v72 H58 L42 42 v44 H28 Z" fill="#e50914"/>',

    music:
      '<circle cx="50" cy="50" r="38" fill="#fff"/>' +
      '<path d="M44 30 v32 a9 9 0 1 1 -6 -8 V26 l22 -4 v8 Z" fill="#1db954"/>',

    bubbles:
      '<circle cx="38" cy="58" r="24" fill="rgba(255,255,255,0.35)" stroke="#fff" stroke-width="5"/>' +
      '<circle cx="68" cy="34" r="15" fill="rgba(255,255,255,0.35)" stroke="#fff" stroke-width="5"/>' +
      '<circle cx="72" cy="72" r="9" fill="rgba(255,255,255,0.35)" stroke="#fff" stroke-width="4"/>' +
      '<path d="M28 48 a12 12 0 0 1 10 -8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',

    lock:
      '<rect x="24" y="44" width="52" height="40" rx="8" fill="#fff"/>' +
      '<path d="M34 44 V32 a16 16 0 0 1 32 0 V44" stroke="#fff" stroke-width="8" fill="none"/>',

    tv:
      '<rect x="12" y="22" width="76" height="50" rx="8" fill="#fff"/>' +
      '<path d="M38 84 h24 M50 72 v12" stroke="#fff" stroke-width="7" stroke-linecap="round"/>',

    star:
      '<path d="M50 10 l11 25 27 3 -20 18 6 27 -24 -14 -24 14 6 -27 -20 -18 27 -3 Z" fill="#fff"/>'
  };

  window.kidsIcon = function (name) {
    var body = window.KIDS_ICONS[name] || window.KIDS_ICONS.star;
    return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' + body + '</svg>';
  };
})();
