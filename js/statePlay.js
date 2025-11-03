(function () {
    'use strict';
  
    function StatePlay() {
      this.name = 'play';
    }
  
    StatePlay.prototype.init = function () {
      this.scoreElem = document.querySelector('.score');
      this.stageElem = document.querySelector('.stage');
      this.dimLong = 28;
      this.dimShort = 16;
      this.padding = 0.25;
      this.boardTiles = new g.Group();
      this.keys = {};
      this.score = 0;
      this.scoreElem.textContent = this.score;
      this.time = new g.Time();
  
      this.getDimensions();
      if (this.winWidth < this.winHeight) {
        this.rows = this.dimLong;
        this.cols = this.dimShort;
      } else {
        this.rows = this.dimShort;
        this.cols = this.dimLong;
      }
  
      this.grid = new g.Grid(this.cols, this.rows);
      this.resize();
      this.createBoardTiles();
  
      // Bind event handlers
      this._keydownHandler = this.keydown.bind(this);
      this._resizeHandler = this.resize.bind(this);
  
      window.addEventListener('keydown', this._keydownHandler, false);
      window.addEventListener('resize', this._resizeHandler, false);
  
      this.snake = new g.Snake({ parentState: this });
      this.food = new g.Food({ parentState: this });
    };
  
    StatePlay.prototype.getDimensions = function () {
      this.winWidth = window.innerWidth;
      this.winHeight = window.innerHeight;
      this.activeWidth = this.winWidth - this.winWidth * this.padding;
      this.activeHeight = this.winHeight - this.winHeight * this.padding;
    };
  
    StatePlay.prototype.resize = function () {
      const _this = g.currentState();
      _this.getDimensions();
      _this.stageRatio = _this.rows / _this.cols;
  
      if (_this.activeWidth > _this.activeHeight / _this.stageRatio) {
        _this.stageHeight = _this.activeHeight;
        _this.stageWidth = Math.floor(_this.stageHeight / _this.stageRatio);
      } else {
        _this.stageWidth = _this.activeWidth;
        _this.stageHeight = Math.floor(_this.stageWidth * _this.stageRatio);
      }
  
      _this.stageElem.style.width = _this.stageWidth + 'px';
      _this.stageElem.style.height = _this.stageHeight + 'px';
      _this.tileWidth = ~~(_this.stageWidth / _this.cols);
      _this.tileHeight = ~~(_this.stageHeight / _this.rows);
      _this.dimAvg = (_this.activeWidth + _this.activeHeight) / 2;
      _this.spacing = Math.max(1, ~~(_this.dimAvg * 0.0025));
  
      _this.boardTiles.each('updateDimensions');
      _this.snake?.updateDimensions();
      _this.food?.updateDimensions();
    };
  
    StatePlay.prototype.createBoardTiles = function () {
      for (let y = 0; y < this.rows; y++) {
        for (let x = 0; x < this.cols; x++) {
          this.boardTiles.add(
            new g.BoardTile({
              parentState: this,
              col: x,
              row: y,
              x: x * this.tileWidth,
              y: y * this.tileHeight,
              w: this.tileWidth - this.spacing,
              h: this.tileHeight - this.spacing,
            })
          );
        }
      }
    };
  
    StatePlay.prototype.keydown = function (e) {
      e.preventDefault();
      const code = e.keyCode || e.which;
      const state = g.currentState();
  
      if (code === 38 || code === 87) state.keys.up = 1;
      if (code === 40 || code === 83) state.keys.down = 1;
      if (code === 39 || code === 68) state.keys.right = 1;
      if (code === 37 || code === 65) state.keys.left = 1;
    };
  
    StatePlay.prototype.step = function () {
      this.boardTiles.each('update');
      this.boardTiles.each('render');
      this.snake.update();
      this.snake.render();
      this.food.update();
      this.food.render();
      this.time.update();
    };
  
    StatePlay.prototype.exit = function () {
      window.removeEventListener('keydown', this._keydownHandler, false);
      window.removeEventListener('resize', this._resizeHandler, false);
      this.stageElem.innerHTML = '';
      this.grid.tiles = null;
      this.time = null;
    };
  
    g.addState(new StatePlay());
  })();
  