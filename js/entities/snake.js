(function () {
  'use strict';

  g.Snake = function (opt) {
    this.parentState = opt.parentState;
    this.dir = 'e';
    this.currDir = this.dir;
    this.tiles = [];

    // Initial body setup
    for (let i = 0; i < 5; i++) {
      this.tiles.push(
        new g.SnakeTile({
          parentState: this.parentState,
          parentGroup: this.tiles,
          col: 8 - i,
          row: 3,
          x: (8 - i) * opt.parentState.tileWidth,
          y: 3 * opt.parentState.tileHeight,
          w: opt.parentState.tileWidth - opt.parentState.spacing,
          h: opt.parentState.tileHeight - opt.parentState.spacing,
        })
      );
    }

    // Game dynamics
    this.last = 0;
    this.updateTick = 10;
    this.updateTickMax = this.updateTick;
    this.updateTickLimit = 3;
    this.updateTickChange = 0.2;
    this.deathFlag = 0;
    this.justAteTick = 0;
    this.justAteTickMax = 1;
    this.justAteTickChange = 0.05;

    // Sync initial position to grid
    for (let i = this.tiles.length; i--; ) {
      this.parentState.grid.set(this.tiles[i].col, this.tiles[i].row, 'snake');
    }
  };

  g.Snake.prototype.updateDimensions = function () {
    for (let i = this.tiles.length; i--; ) this.tiles[i].updateDimensions();
  };

  g.Snake.prototype.update = function () {
    const keys = this.parentState.keys || (this.parentState.keys = {});

    // direction changes (block 180° reversals)
    if (keys.up && this.dir !== 's' && this.currDir !== 's') this.dir = 'n';
    else if (keys.down && this.dir !== 'n' && this.currDir !== 'n') this.dir = 's';
    else if (keys.right && this.dir !== 'w' && this.currDir !== 'w') this.dir = 'e';
    else if (keys.left && this.dir !== 'e' && this.currDir !== 'e') this.dir = 'w';

    // clear flags
    keys.up = keys.down = keys.left = keys.right = 0;

    // timing
    this.updateTick += this.parentState.time.ndelta;
    if (this.updateTick < this.updateTickMax) {
      // not time to move yet
      for (let i = this.tiles.length; i--; ) this.tiles[i].update(i);
      return;
    }
    this.updateTick -= this.updateTickMax;

    // shift snake forward
    this.tiles.unshift(
      new g.SnakeTile({
        parentState: this.parentState,
        parentGroup: this.tiles,
        col: this.tiles[0].col,
        row: this.tiles[0].row,
        x: this.tiles[0].x,
        y: this.tiles[0].y,
        w: this.parentState.tileWidth - this.parentState.spacing,
        h: this.parentState.tileHeight - this.parentState.spacing,
      })
    );

    this.last = this.tiles.pop();
    this.parentState.stageElem.removeChild(this.last.elem);

    // mark last tile as "pressed"
    const lastIndex = this.last.col + this.last.row * this.parentState.cols;
    const lastTile = this.parentState.boardTiles.collection[lastIndex];
    if (lastTile) lastTile.classes.pressed = 3;

    // clear old tail from grid
    this.parentState.grid.set(this.last.col, this.last.row, 'empty');

    // move head
    if (this.dir === 'n') {
      this.currDir = 'n';
      this.tiles[0].row--;
    } else if (this.dir === 's') {
      this.currDir = 's';
      this.tiles[0].row++;
    } else if (this.dir === 'w') {
      this.currDir = 'w';
      this.tiles[0].col--;
    } else if (this.dir === 'e') {
      this.currDir = 'e';
      this.tiles[0].col++;
    }

    // wrap around edges
    if (this.tiles[0].col >= this.parentState.cols) this.tiles[0].col = 0;
    if (this.tiles[0].col < 0) this.tiles[0].col = this.parentState.cols - 1;
    if (this.tiles[0].row >= this.parentState.rows) this.tiles[0].row = 0;
    if (this.tiles[0].row < 0) this.tiles[0].row = this.parentState.rows - 1;

    // collision check
    if (this.parentState.grid.get(this.tiles[0].col, this.tiles[0].row) === 'snake') {
      this.deathFlag = 1;
      return;
    }

    // eating check
    if (this.parentState.grid.get(this.tiles[0].col, this.tiles[0].row) === 'food') {
      // grow one
      this.tiles.push(
        new g.SnakeTile({
          parentState: this.parentState,
          parentGroup: this.tiles,
          col: this.last.col,
          row: this.last.row,
          x: this.last.x,
          y: this.last.y,
          w: this.parentState.tileWidth - this.parentState.spacing,
          h: this.parentState.tileHeight - this.parentState.spacing,
        })
      );

      // speed up gradually
      if (this.updateTickMax - this.updateTickChange > this.updateTickLimit)
        this.updateTickMax -= this.updateTickChange;

      // update score
      this.parentState.score++;
      this.parentState.scoreElem.textContent = this.parentState.score;

      // glow the snake briefly
      this.justAteTick = this.justAteTickMax;

      // remove and respawn food
      this.parentState.food.eaten = 1;
      this.parentState.stageElem.removeChild(this.parentState.food.tile.elem);

      setTimeout(() => {
        this.parentState.food = new g.Food({ parentState: this.parentState });
      }, 300);
    }

    // sync grid again
    for (let i = this.tiles.length; i--; ) {
      this.parentState.grid.set(this.tiles[i].col, this.tiles[i].row, 'snake');
    }

    // update visuals
    for (let i = this.tiles.length; i--; ) this.tiles[i].update(i);

    // glow animation when eating
    if (this.justAteTick > 0) this.justAteTick -= this.justAteTickChange;
    else if (this.justAteTick < 0) this.justAteTick = 0;
  };

  g.Snake.prototype.render = function () {
    for (let i = this.tiles.length; i--; ) this.tiles[i].render(i);
  };
})();
