(function () {
  'use strict';

  g.Food = function (opt) {
    this.parentState = opt.parentState;
    this.tile = new g.FoodTile({
      parentState: this.parentState,
      col: 0,
      row: 0,
      x: 0,
      y: 0,
      w: opt.parentState.tileWidth - opt.parentState.spacing,
      h: opt.parentState.tileHeight - opt.parentState.spacing,
    });
    this.reset();
    this.eaten = 0;
    this.birthTick = 1;
    this.deathTick = 0;
    this.birthTickChange = 0.025;
    this.deathTickChange = 0.05;
  };

  g.Food.prototype.reset = function () {
    const empty = [];
    for (let x = 0; x < this.parentState.cols; x++) {
      for (let y = 0; y < this.parentState.rows; y++) {
        if (this.parentState.grid.get(x, y) === 'empty') {
          empty.push({ x, y });
        }
      }
    }
    const newTile = empty[g.util.randInt(0, empty.length - 1)];
    this.tile.col = newTile.x;
    this.tile.row = newTile.y;

    // "Nom" sound when new food spawns
    if (this.parentState.isRunning && this.parentState.soundEnabled && g.audio?.beep) {
      g.audio.beep({ freq: 720, duration: 0.05 });
    }
  };

  g.Food.prototype.updateDimensions = function () {
    this.tile.updateDimensions();
  };

  g.Food.prototype.update = function () {
    this.tile.update();
    if (this.birthTick > 0) this.birthTick -= this.birthTickChange;
    else if (this.birthTick < 0) this.birthTick = 0;
    this.parentState.grid.set(this.tile.col, this.tile.row, 'food');
  };

  g.Food.prototype.render = function () {
    this.tile.render();
  };
})();
