(function () {
  "use strict";

  function StatePlay() {
    this.name = "play";
  }

  StatePlay.prototype.init = function () {
    this.scoreElem = document.querySelector(".score");
    this.stageElem = document.querySelector(".stage");
    this.startScreen = document.getElementById("start-screen");
    this.gameOverScreen = document.getElementById("game-over-screen");
    this.finalScoreElem = document.querySelector(".final-score");
    this.startBtn = document.getElementById("start-btn");
    this.retryBtn = document.getElementById("retry-btn");

    // --- Config ---
    this.dimLong = 28;
    this.dimShort = 16;
    this.padding = 0.25;
    this.boardTiles = new g.Group();
    this.keys = {};
    this.score = 0;
    this.lastScore = 0; // stores score before game over
    this.scoreElem.textContent = this.score;
    this.time = new g.Time();

    this.isRunning = false;
    this.isGameOver = false;

    // --- Grid setup ---
    this.getDimensions();
    this.rows = this.winWidth < this.winHeight ? this.dimLong : this.dimShort;
    this.cols = this.winWidth < this.winHeight ? this.dimShort : this.dimLong;
    this.grid = new g.Grid(this.cols, this.rows);
    this.resize();
    this.createBoardTiles();

    // --- Event bindings ---
    this._keydownHandler = this.keydown.bind(this);
    this._resizeHandler = this.resize.bind(this);
    window.addEventListener("keydown", this._keydownHandler, false);
    window.addEventListener("resize", this._resizeHandler, false);

    this.startBtn.onclick = () => this.startGame();
    this.retryBtn.onclick = () => this.restartGame();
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

    _this.tileWidth = Math.floor(_this.stageWidth / _this.cols);
    _this.tileHeight = Math.floor(_this.stageHeight / _this.rows);
    _this.stageWidth = _this.tileWidth * _this.cols;
    _this.stageHeight = _this.tileHeight * _this.rows;

    _this.stageElem.style.width = _this.stageWidth + "px";
    _this.stageElem.style.height = _this.stageHeight + "px";
    _this.dimAvg = (_this.activeWidth + _this.activeHeight) / 2;
    _this.spacing = Math.max(1, Math.floor(_this.dimAvg * 0.0025));

    _this.boardTiles.each("updateDimensions");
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
            w: this.tileWidth,
            h: this.tileHeight,
          })
        );
      }
    }
  };

  // ------------------- GAME FLOW -------------------

  StatePlay.prototype.startGame = function () {
    // Hide start overlay and start running
    this.startScreen.classList.remove("active");
    this.gameOverScreen.classList.remove("active");

    this.isRunning = true;
    this.isGameOver = false;

    // Initialize snake and food
    this.snake = new g.Snake({ parentState: this });
    this.food = new g.Food({ parentState: this });
  };

  StatePlay.prototype.gameOver = function () {
    this.isRunning = false;
    this.isGameOver = true;

    // Preserve score until retry
    this.lastScore = this.score;
    this.finalScoreElem.textContent = "Score: " + this.lastScore;

    this.gameOverScreen.classList.add("active");
  };

  StatePlay.prototype.restartGame = function () {
    // Remove overlays
    this.gameOverScreen.classList.remove("active");

    // Clean up old entities and grid
    this.stageElem.innerHTML = "";
    this.boardTiles.empty();
    this.grid = new g.Grid(this.cols, this.rows);

    // Reset score and update display
    this.score = 0;
    this.scoreElem.textContent = this.score;

    // Recreate board and start new game immediately
    this.createBoardTiles();
    this.startGame();
  };

  // ------------------- CONTROLS -------------------

  StatePlay.prototype.keydown = function (e) {
    if (!this.isRunning) return;
    e.preventDefault();
    const code = e.keyCode || e.which;
    const state = g.currentState();

    if (code === 38 || code === 87) state.keys.up = 1;
    if (code === 40 || code === 83) state.keys.down = 1;
    if (code === 39 || code === 68) state.keys.right = 1;
    if (code === 37 || code === 65) state.keys.left = 1;
  };

  // ------------------- LOOP -------------------

  StatePlay.prototype.step = function () {
    if (!this.isRunning || this.isGameOver) return;

    this.boardTiles.each("update");
    this.boardTiles.each("render");
    this.snake.update();
    this.snake.render();
    this.food.update();
    this.food.render();

    // Update score during play only
    this.scoreElem.textContent = this.score;

    // Detect death
    if (this.snake.deathFlag) {
      this.gameOver();
    }

    this.time.update();
  };

  StatePlay.prototype.exit = function () {
    window.removeEventListener("keydown", this._keydownHandler, false);
    window.removeEventListener("resize", this._resizeHandler, false);
    this.stageElem.innerHTML = "";
    this.grid.tiles = null;
    this.time = null;
  };

  g.addState(new StatePlay());
})();
