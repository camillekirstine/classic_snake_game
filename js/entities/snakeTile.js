(function () {
    'use strict';
  
    g.SnakeTile = function (opt) {
      this.parentState = opt.parentState;
      this.col = opt.col;
      this.row = opt.row;
      this.x = opt.x;
      this.y = opt.y;
      this.w = opt.w;
      this.h = opt.h;
      this.elem = document.createElement('div');
      this.elem.style.position = 'absolute';
      this.parentState.stageElem.appendChild(this.elem);
    };
  
    g.SnakeTile.prototype.update = function (i) {
      this.x = this.col * this.parentState.tileWidth;
      this.y = this.row * this.parentState.tileHeight;
    };
  
    g.SnakeTile.prototype.updateDimensions = function () {
      this.w = this.parentState.tileWidth - this.parentState.spacing;
      this.h = this.parentState.tileHeight - this.parentState.spacing;
    };
  
    g.SnakeTile.prototype.render = function (i) {
      this.elem.style.left = this.x + 'px';
      this.elem.style.top = this.y + 'px';
      this.elem.style.width = this.w + 'px';
      this.elem.style.height = this.h + 'px';
  
      if (i === 0) {
        this.elem.className = 'tile snake head';
      } else {
        this.elem.className = 'tile snake';
      }
    };
  })();
  