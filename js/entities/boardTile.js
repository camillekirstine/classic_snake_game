(function () {
  'use strict';

  g.BoardTile = function (opt) {
    this.parentState = opt.parentState;
    this.col = opt.col;
    this.row = opt.row;
    this.x = opt.x;
    this.y = opt.y;
    this.z = 0;
    this.w = opt.w;
    this.h = opt.h;
    this.elem = document.createElement('div');
    this.elem.className = 'tile';
    this.parentState.stageElem.appendChild(this.elem);

    // Visual state flags
    this.classes = {
      pressed: 0,
      path: 0,
      up: 0,
      down: 0,
      left: 0,
      right: 0,
    };

    this.updateDimensions();
  };

  g.BoardTile.prototype.update = function () {
    // Fade out transient visual classes
    for (const k in this.classes) {
      if (this.classes[k] > 0) this.classes[k]--;
    }
  
    const snakeHead = this.parentState.snake?.tiles?.[0];
    const foodTile = this.parentState.food?.tile;
  
    if (!snakeHead || !foodTile || this.parentState.food.eaten) return;
  
    // Mark path direction
    if (snakeHead.col === foodTile.col) {
      if (this.col === snakeHead.col) {
        if (this.row > snakeHead.row && this.row < foodTile.row) this.classes.down = 2;
        else if (this.row < snakeHead.row && this.row > foodTile.row) this.classes.up = 2;
        this.classes.path = 2;
      }
    } else if (snakeHead.row === foodTile.row) {
      if (this.row === snakeHead.row) {
        if (this.col > snakeHead.col && this.col < foodTile.col) this.classes.right = 2;
        else if (this.col < snakeHead.col && this.col > foodTile.col) this.classes.left = 2;
        this.classes.path = 2;
      }
    }
  };
  

  g.BoardTile.prototype.updateDimensions = function () {
    this.x = this.col * this.parentState.tileWidth;
    this.y = this.row * this.parentState.tileHeight;
    this.w = this.parentState.tileWidth - this.parentState.spacing;
    this.h = this.parentState.tileHeight - this.parentState.spacing;
    const e = this.elem.style;
    e.left = this.x + 'px';
    e.top = this.y + 'px';
    e.width = this.w + 'px';
    e.height = this.h + 'px';
  };

  g.BoardTile.prototype.render = function () {
    let classString = 'tile ';
    for (const k in this.classes) {
      if (this.classes[k] > 0) classString += k + ' ';
    }
    this.elem.className = classString.trim();
  };
})();
