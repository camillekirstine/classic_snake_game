(function () {
    'use strict';
  
    g.FoodTile = function (opt) {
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
  
    g.FoodTile.prototype.update = function () {
      this.x = this.col * this.parentState.tileWidth;
      this.y = this.row * this.parentState.tileHeight;
    };
  
    g.FoodTile.prototype.updateDimensions = function () {
      this.w = this.parentState.tileWidth - this.parentState.spacing;
      this.h = this.parentState.tileHeight - this.parentState.spacing;
    };
  
    g.FoodTile.prototype.render = function () {
      this.elem.style.left = this.x + 'px';
      this.elem.style.top = this.y + 'px';
      this.elem.style.width = this.w + 'px';
      this.elem.style.height = this.h + 'px';
      this.elem.className = 'tile food';
    };
  })();
  