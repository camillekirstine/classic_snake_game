(function () {
    'use strict';
  
    g.config = {
      title: 'Snake',
      debug: window.location.hash === '#debug',
      state: 'play',
    };
  
    g.setState(g.config.state);
    g.time = new g.Time();
  
    g.step = function () {
      requestAnimationFrame(g.step);
      g.states[g.state].step();
      g.time.update();
    };
  
    window.addEventListener('load', g.step, false);
  })();
  