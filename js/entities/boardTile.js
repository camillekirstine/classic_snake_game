(function () {
    'use strict';
  
    g.BoardTile = function (opt) {
      this.parentState = opt.parentState;
      this.col = opt.col;
      this.row = opt.row;
      this.x = opt.x;
      this.y = opt.y;
      this.w = opt.w;
      this.h = opt.h;
      this.elem = document.createElement('div');
      this.elem.className = 'tile';
      this.elem.style.position = 'absolute';
      this.parentState.stageElem.appendChild(this.elem);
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
      for (var k in this.classes) {
        if (this.classes[k]) this.classes[k]--;
      }
  
      if (
        this.parentState.food.tile.col === this.col ||
        this.parentState.food.tile.row === this.row
      ) {
        this.classes.path = 1;
        this.classes.right =
          this.col < this.parentState.food.tile.col ? 1 : 0;
        this.classes.left =
          this.col > this.parentState.food.tile.col ? 1 : 0;
        this.classes.up =
          this.row > this.parentState.food.tile.row ? 1 : 0;
        this.classes.down =
          this.row < this.parentState.food.tile.row ? 1 : 0;
      } else {
        this.classes.path = 0;
      }
  
      if (this.parentState.food.eaten) this.classes.path = 0;
    };
  
    g.BoardTile.prototype.updateDimensions = function () {
      this.x = this.col * this.parentState.tileWidth;
      this.y = this.row * this.parentState.tileHeight;
      this.w = this.parentState.tileWidth - this.parentState.spacing;
      this.h = this.parentState.tileHeight - this.parentState.spacing;
      this.elem.style.left = this.x + 'px';
      this.elem.style.top = this.y + 'px';
      this.elem.style.width = this.w + 'px';
      this.elem.style.height = this.h + 'px';
    };
  
    g.BoardTile.prototype.render = function () {
      let classString = '';
      for (var k in this.classes) {
        if (this.classes[k]) classString += k + ' ';
      }
      this.elem.className = 'tile ' + classString;
    };
  })();
  