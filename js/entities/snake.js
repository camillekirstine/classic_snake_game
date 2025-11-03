(function () {
    'use strict';
  
    g.Snake = function (opt) {
      this.parentState = opt.parentState;
      this.dir = 'e';
      this.currDir = this.dir;
      this.tiles = [];
      for (var i = 0; i < 5; i++) {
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
      this.last = 0;
      this.updateTick = 10;
      this.updateTickMax = this.updateTick;
      this.updateTickLimit = 3;
      this.updateTickChange = 0.2;
      this.deathFlag = 0;
      this.justAteTick = 0;
      this.justAteTickMax = 1;
      this.justAteTickChange = 0.05;
  
      for (let i = this.tiles.length; i--; ) {
        this.parentState.grid.set(
          this.tiles[i].col,
          this.tiles[i].row,
          'snake'
        );
      }
    };
  
    g.Snake.prototype.updateDimensions = function () {
      for (let i = this.tiles.length; i--; ) {
        this.tiles[i].updateDimensions();
      }
    };
  
    g.Snake.prototype.update = function () {
      const keys = this.parentState.keys || (this.parentState.keys = {});
  
      // direction changes (block 180° turns within same tick)
      if (keys.up && this.dir !== 's' && this.currDir !== 's') this.dir = 'n';
      else if (keys.down && this.dir !== 'n' && this.currDir !== 'n') this.dir = 's';
      else if (keys.right && this.dir !== 'w' && this.currDir !== 'w') this.dir = 'e';
      else if (keys.left && this.dir !== 'e' && this.currDir !== 'e') this.dir = 'w';
  
      // do NOT replace the object; just clear the flags
      this.parentState.keys.up = 0;
      this.parentState.keys.down = 0;
      this.parentState.keys.left = 0;
      this.parentState.keys.right = 0;
  
      this.updateTick += this.parentState.time.ndelta;
      if (this.updateTick >= this.updateTickMax) {
        this.updateTick -= this.updateTickMax;
  
        // shift
        this.tiles.unshift(
          new g.SnakeTile({
            parentState: this.parentState,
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
        this.parentState.boardTiles.collection[
          this.last.col + this.last.row * this.parentState.cols
        ].classes.pressed = 2;
  
        // update grid for old tail and existing body
        this.parentState.grid.set(this.last.col, this.last.row, 'empty');
  
        // move head
        if (this.dir === 'n') { this.currDir = 'n'; this.tiles[0].row--; }
        else if (this.dir === 's') { this.currDir = 's'; this.tiles[0].row++; }
        else if (this.dir === 'w') { this.currDir = 'w'; this.tiles[0].col--; }
        else if (this.dir === 'e') { this.currDir = 'e'; this.tiles[0].col++; }
  
        // wrap
        if (this.tiles[0].col >= this.parentState.cols) this.tiles[0].col = 0;
        if (this.tiles[0].col < 0) this.tiles[0].col = this.parentState.cols - 1;
        if (this.tiles[0].row >= this.parentState.rows) this.tiles[0].row = 0;
        if (this.tiles[0].row < 0) this.tiles[0].row = this.parentState.rows - 1;
  
        // collision with body?
        if (this.parentState.grid.get(this.tiles[0].col, this.tiles[0].row) === 'snake') {
          this.deathFlag = 1;
        }
  
        // eating
        if (this.parentState.grid.get(this.tiles[0].col, this.tiles[0].row) === 'food') {
          this.tiles.push(
            new g.SnakeTile({
              parentState: this.parentState,
              col: this.last.col,
              row: this.last.row,
              x: this.last.x,
              y: this.last.y,
              w: this.parentState.tileWidth - this.parentState.spacing,
              h: this.parentState.tileHeight - this.parentState.spacing,
            })
          );
          if (this.updateTickMax - this.updateTickChange > this.updateTickLimit)
            this.updateTickMax -= this.updateTickChange;
  
          this.parentState.score++;
          this.parentState.scoreElem.textContent = this.parentState.score;
          this.justAteTick = this.justAteTickMax;
  
          this.parentState.food.eaten = 1;
          this.parentState.stageElem.removeChild(this.parentState.food.tile.elem);
  
          setTimeout(() => {
            this.parentState.food = new g.Food({ parentState: this.parentState });
          }, 300);
        }
  
        // re-sync grid with new body after movement
        for (let i = this.tiles.length; i--; ) {
          this.parentState.grid.set(this.tiles[i].col, this.tiles[i].row, 'snake');
        }
  
        if (this.deathFlag) g.setState('play');
      }
  
      for (let i = this.tiles.length; i--; ) this.tiles[i].update(i);
      if (this.justAteTick > 0) this.justAteTick -= this.justAteTickChange;
      else if (this.justAteTick < 0) this.justAteTick = 0;
    };
  
    g.Snake.prototype.render = function () {
      for (let i = this.tiles.length; i--; ) this.tiles[i].render(i);
    };
  })();
  