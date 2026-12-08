/*
 * Tiny synthesized sound effects (Web Audio), so the app ships no audio files.
 * Browsers only allow audio after a key press or click; the first remote
 * button press unlocks it.
 */
(function () {
  'use strict';

  var ctx = null;
  var enabled = true;

  function audio() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, duration, type, volume, slideTo) {
    var a = audio();
    if (!a || !enabled) return;
    var t = a.currentTime + start;
    var osc = a.createOscillator();
    var gain = a.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + duration);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume || 0.12, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain);
    gain.connect(a.destination);
    osc.start(t);
    osc.stop(t + duration + 0.05);
  }

  window.Sound = {
    setEnabled: function (on) { enabled = !!on; },
    isEnabled: function () { return enabled; },
    unlock: function () { audio(); },
    move: function () { tone(660, 0, 0.09, 'sine', 0.08, 880); },
    select: function () {
      tone(523, 0, 0.14, 'triangle', 0.12);
      tone(659, 0.08, 0.14, 'triangle', 0.12);
      tone(784, 0.16, 0.22, 'triangle', 0.12);
    },
    bump: function () { tone(220, 0, 0.12, 'sine', 0.08, 180); },
    oops: function () {
      tone(392, 0, 0.18, 'triangle', 0.1);
      tone(330, 0.15, 0.25, 'triangle', 0.1);
    },
    pop: function (pitch) { tone(pitch || 500, 0, 0.12, 'sine', 0.15, (pitch || 500) * 2.2); },
    cheer: function () {
      [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.1, 0.25, 'triangle', 0.12); });
    }
  };
})();
