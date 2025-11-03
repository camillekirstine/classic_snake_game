(function () {
    'use strict';
  
    g.Group = function () {
      this.collection = [];
      this.length = 0;
    };
  
    g.Group.prototype.add = function (item) {
      this.collection.push(item);
      this.length++;
    };
  
    g.Group.prototype.each = function (action) {
      for (let i = 0; i < this.length; i++) {
        this.collection[i][action](i);
      }
    };
  
    g.Time = function () {
      this.reset();
    };
  
    g.Time.prototype.reset = function () {
      this.now = Date.now();
      this.last = Date.now();
      this.delta = 60;
      this.ndelta = 1;
      this.elapsed = 0;
      this.nelapsed = 0;
    };
  
    g.Time.prototype.update = function () {
      this.now = Date.now();
      this.delta = this.now - this.last;
      this.ndelta = Math.min(Math.max(this.delta / (1000 / 60), 0.0001), 10);
      this.elapsed += this.delta;
      this.nelapsed += this.ndelta;
      this.last = this.now;
    };
  
    g.states = {};
  
    g.addState = function (state) {
      g.states[state.name] = state;
    };
  
    g.setState = function (name) {
      if (g.state) g.states[g.state].exit();
      g.state = name;
      g.states[g.state].init();
    };
  
    g.currentState = function () {
      return g.states[g.state];
    };
  })();
  