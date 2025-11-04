(function () {
  'use strict';

  window.g = window.g || {};

  // Math shortcuts
  g.m = Math;
  g.mathProps = 'E LN10 LN2 LOG2E LOG10E PI SQRT1_2 SQRT2 abs acos asin atan ceil cos exp floor log round sin sqrt tan atan2 pow max min'.split(' ');
  for (var i = 0; i < g.mathProps.length; i++) {
    g[g.mathProps[i]] = g.m[g.mathProps[i]];
  }

  g.isset = function (prop) { return typeof prop !== 'undefined'; };

  g.log = function () {
    if (g.config && g.config.debug && window.console) {
      console.log.apply(console, arguments);
    }
  };

  g.util = {
    rand(min, max) { return g.m.random() * (max - min) + min; },
    randInt(min, max) { return g.m.floor(g.m.random() * (max - min + 1)) + min; },
  };

  // Simple WebAudio beeper for retro feedback
  let _ctx;
  function ensureCtx() {
    if (!_ctx) _ctx = new (window.AudioContext || window.webkitAudioContext)();
    // resume on interaction if suspended
    if (_ctx.state === 'suspended') _ctx.resume();
    return _ctx;
  }

  g.audio = {
    beep({ freq = 800, duration = 0.08, type = 'square', vol = 0.05 } = {}) {
      try {
        const ctx = ensureCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.value = vol;
        osc.connect(gain);
        gain.connect(ctx.destination);
        const now = ctx.currentTime;
        osc.start(now);
        osc.stop(now + duration);
      } catch (e) {
        // no-op on unsupported browsers
      }
    }
  };
})();