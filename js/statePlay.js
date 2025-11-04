(function () {
  'use strict';

  class StatePlay {
    constructor() {
      this.name = 'play';
    }

    init() {
      // Elements
      this.scoreElem = document.querySelector('.score');
      this.highScoreElem = document.querySelector('.highscore');
      this.hudElem = document.querySelector('.hud');
      this.titleHeader = document.querySelector('.title-header');
      this.stageElem = document.querySelector('.stage');
      this.flashOverlay = document.querySelector('.flash-overlay');
      this.soundToggleBtn = document.getElementById('sound-toggle');
      this.startScreen = document.getElementById('start-screen');
      this.gameOverScreen = document.getElementById('game-over-screen');
      this.finalScoreElem = document.querySelector('.final-score');
      this.startBtn = document.getElementById('start-btn');
      this.retryBtn = document.getElementById('retry-btn');

      // Config
      this.dimLong = 28;
      this.dimShort = 16;
      this.padding = 0.25;
      this.boardTiles = new g.Group();
      this.keys = {};
      this.score = 0;
      this.lastScore = 0;
      this.highScores = [];
      this.scoreElem.textContent = this.score;
      this.time = new g.Time();
      this.isRunning = false;
      this.isGameOver = false;
      this.isEnteringName = false;
      this.newHighScoreActive = false;

      // 🔊 Sound
      this.soundEnabled = localStorage.getItem('soundEnabled') !== 'false';

      // Dimensions + grid
      this.getDimensions();
      if (this.winWidth < this.winHeight) {
        this.rows = this.dimLong;
        this.cols = this.dimShort;
      } else {
        this.rows = this.dimShort;
        this.cols = this.dimLong;
      }
      this.grid = new g.Grid(this.cols, this.rows);

      // Let layout settle, then size + build tiles
      requestAnimationFrame(() => {
        this.resize();
        this.createBoardTiles();
      });

      // High scores
      this.loadHighScores();
      if (this.highScoreElem && this.highScores.length > 0) {
        this.highScoreElem.textContent = this.highScores[0].score;
      }

      // Hide HUD and title initially
      this.hudElem?.classList.remove('active');
      this.titleHeader?.classList.remove('active');

      // Events
      this._keydownHandler = this.keydown.bind(this);
      this._resizeHandler = this.resize.bind(this);
      window.addEventListener('keydown', this._keydownHandler, false);
      window.addEventListener('resize', this._resizeHandler, false);

      if (this.startBtn) this.startBtn.onclick = () => this.startGame();
      if (this.retryBtn) this.retryBtn.onclick = () => this.restartGame();

      // 🎚️ Sound toggle setup
      if (this.soundToggleBtn) {
        this.soundToggleBtn.textContent = this.soundEnabled ? 'SOUND: ON' : 'SOUND: OFF';
        this.soundToggleBtn.classList.toggle('off', !this.soundEnabled);

        this.soundToggleBtn.onclick = () => {
          this.soundEnabled = !this.soundEnabled;
          localStorage.setItem('soundEnabled', this.soundEnabled);
          this.soundToggleBtn.textContent = this.soundEnabled ? 'SOUND: ON' : 'SOUND: OFF';
          this.soundToggleBtn.classList.toggle('off', !this.soundEnabled);

          // Retro click tone
          if (g.audio?.beep) {
            if (this.soundEnabled) {
              g.audio.beep({ freq: 300, duration: 0.04 });
              setTimeout(() => g.audio.beep({ freq: 500, duration: 0.04 }), 60);
            } else {
              g.audio.beep({ freq: 180, duration: 0.04 });
              setTimeout(() => g.audio.beep({ freq: 120, duration: 0.04 }), 50);
            }
          }
        };
      }
    }

    /* ---------- Dimensions ---------- */
    getDimensions() {
      this.winWidth = window.innerWidth;
      this.winHeight = window.innerHeight;
      this.activeWidth = this.winWidth - this.winWidth * this.padding;
      this.activeHeight = this.winHeight - this.winHeight * this.padding;
    }

    resize() {
      const _this = g.currentState();
      if (!_this) return;
      _this.getDimensions();

      _this.stageRatio = _this.rows / _this.cols;

      if (_this.activeWidth > _this.activeHeight / _this.stageRatio) {
        _this.stageHeight = _this.activeHeight;
        _this.stageWidth = Math.floor(_this.stageHeight / _this.stageRatio);
      } else {
        _this.stageWidth = _this.activeWidth;
        _this.stageHeight = Math.floor(_this.stageWidth * _this.stageRatio);
      }

      _this.tileWidth = ~~(_this.stageWidth / _this.cols);
      _this.tileHeight = ~~(_this.stageHeight / _this.rows);
      _this.dimAvg = (_this.activeWidth + _this.activeHeight) / 2;
      _this.spacing = Math.max(1, ~~(_this.dimAvg * 0.0025));

      _this.stageElem.style.width = _this.stageWidth + 'px';
      _this.stageElem.style.height = _this.stageHeight + 'px';

      _this.boardTiles.each('updateDimensions');
      _this.snake?.updateDimensions?.();
      _this.food?.updateDimensions?.();
    }

    createBoardTiles() {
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
    }

    /* ---------- High Scores ---------- */
    loadHighScores() {
      const data = localStorage.getItem('snakeHighScores');
      this.highScores = data ? JSON.parse(data) : [];
    }

    saveHighScores() {
      localStorage.setItem('snakeHighScores', JSON.stringify(this.highScores));
    }

    /* ---------- Game Flow ---------- */
    startGame() {
      this.startScreen?.classList.remove('active');
      this.gameOverScreen?.classList.remove('active');

      // Power-on flash
      if (this.flashOverlay) {
        this.flashOverlay.className = 'flash-overlay active poweron';
        setTimeout(() => (this.flashOverlay.className = 'flash-overlay'), 700);
      }

      // Fade in HUD + Title
      this.hudElem?.classList.add('active');
      this.titleHeader?.classList.add('active');

      this.isRunning = true;
      this.isGameOver = false;
      this.score = 0;
      this.newHighScoreActive = false;
      this.scoreElem.textContent = this.score;

      this.snake = new g.Snake({ parentState: this });
      this.food = new g.Food({ parentState: this });

      if (this.soundEnabled && g.audio?.beep)
        g.audio.beep({ freq: 600, duration: 0.06 });
    }

    gameOver() {
      this.isRunning = false;
      this.isGameOver = true;
      this.lastScore = this.score;

      // Game-over flash
      if (this.flashOverlay) {
        this.flashOverlay.className = 'flash-overlay active gameover';
        setTimeout(() => (this.flashOverlay.className = 'flash-overlay'), 600);
      }

      // Fade out HUD + Title
      this.hudElem?.classList.remove('active');
      this.titleHeader?.classList.remove('active');
      this.highScoreElem?.classList.remove('glow');

      this.loadHighScores();
      const qualifies =
        this.highScores.length < 5 ||
        this.lastScore > (this.highScores[this.highScores.length - 1]?.score || 0);

      if (qualifies) this.enterNameSetup();
      else this.showHighScores();

      if (this.soundEnabled && g.audio?.beep)
        g.audio.beep({ freq: 220, duration: 0.15 });
    }

    restartGame() {
      if (this.soundEnabled && g.audio?.beep)
        g.audio.beep({ freq: 500, duration: 0.1 });
      this.gameOverScreen?.classList.remove('active');

      g.setState('play');
      requestAnimationFrame(() => {
        const newState = g.currentState();
        if (newState && newState.name === 'play') newState.startGame();
      });
    }

    /* ---------- Retro Name Entry ---------- */
    enterNameSetup() {
      this.isEnteringName = true;
      this.nameChars = ['A', 'A', 'A'];
      this.currentLetter = 0;
      this.renderNameEntry();
    }

    renderNameEntry() {
      const html = `
        <h2>NEW HIGH SCORE!</h2>
        <p>Score: ${this.lastScore}</p>
        <h3>ENTER YOUR NAME</h3>
        <div class="name-entry">
          ${this.nameChars
            .map(
              (ch, i) =>
                `<span class="letter ${i === this.currentLetter ? 'active blink' : ''}">${ch}</span>`
            )
            .join('')}
        </div>
        <p class="hint">(Use ↑ ↓ ← → to change, Enter to confirm)</p>
      `;
      this.gameOverScreen.innerHTML = html;
      this.gameOverScreen.classList.add('active');
    }

    confirmName() {
      const playerName = this.nameChars.join('');
      this.highScores.push({ name: playerName, score: this.lastScore });
      this.highScores.sort((a, b) => b.score - a.score);
      this.highScores = this.highScores.slice(0, 5);
      this.saveHighScores();

      if (this.highScoreElem) {
        this.highScoreElem.textContent = this.highScores[0]?.score || 0;
      }

      this.isEnteringName = false;
      this.showHighScores();

      if (this.soundEnabled && g.audio?.beep)
        g.audio.beep({ freq: 880, duration: 0.08 });
    }

    showHighScores() {
      let html = `
        <h2>GAME OVER</h2>
        <p>Score: ${this.lastScore}</p>
        <h3>HIGH SCORES</h3>
        <ul class='highscore-list'>
      `;
      this.highScores.forEach((s) => {
        html += `<li>${s.name} .... ${s.score}</li>`;
      });
      html += `
        </ul>
        <button id='retry-btn'>Retry</button>
      `;

      this.gameOverScreen.innerHTML = html;
      this.gameOverScreen.classList.add('active');

      const retry = document.getElementById('retry-btn');
      if (retry) retry.onclick = () => this.restartGame();
    }

    /* ---------- Controls ---------- */
    keydown(e) {
      const code = e.keyCode || e.which;

      if (this.isEnteringName) {
        e.preventDefault();
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        let idx = alphabet.indexOf(this.nameChars[this.currentLetter]);

        const beep = (freq) => {
          if (this.soundEnabled && g.audio?.beep) g.audio.beep({ freq, duration: 0.05 });
        };

        if (code === 37) {
          this.currentLetter =
            (this.currentLetter - 1 + this.nameChars.length) % this.nameChars.length;
          beep(500);
        } else if (code === 39) {
          this.currentLetter = (this.currentLetter + 1) % this.nameChars.length;
          beep(500);
        } else if (code === 38) {
          this.nameChars[this.currentLetter] = alphabet[(idx + 1) % alphabet.length];
          beep(700);
        } else if (code === 40) {
          this.nameChars[this.currentLetter] =
            alphabet[(idx - 1 + alphabet.length) % alphabet.length];
          beep(700);
        } else if (code === 13) {
          this.confirmName();
          return;
        }
        this.renderNameEntry();
        return;
      }

      if (!this.isRunning) return;
      e.preventDefault();
      const state = g.currentState();
      if (code === 38 || code === 87) state.keys.up = 1;
      if (code === 40 || code === 83) state.keys.down = 1;
      if (code === 39 || code === 68) state.keys.right = 1;
      if (code === 37 || code === 65) state.keys.left = 1;
    }

    /* ---------- Game Loop ---------- */
    step() {
      if (!this.isRunning || this.isGameOver) return;

      this.boardTiles.each('update');
      this.boardTiles.each('render');
      this.snake.update();
      this.snake.render();
      this.food.update();
      this.food.render();

      this.scoreElem.textContent = this.score;

      // Live high score + glow
      if (this.highScoreElem) {
        const topScore = this.highScores[0]?.score || 0;
        if (this.score > topScore && !this.newHighScoreActive) {
          this.highScoreElem.textContent = this.score;
          this.highScoreElem.classList.add('glow');
          this.newHighScoreActive = true;
          if (this.soundEnabled && g.audio?.beep)
            g.audio.beep({ freq: 800, duration: 0.1 });
        } else if (this.score <= topScore && this.newHighScoreActive) {
          this.highScoreElem.classList.remove('glow');
          this.newHighScoreActive = false;
        }
      }

      if (this.snake.deathFlag) this.gameOver();
      this.time.update();
    }

    exit() {
      window.removeEventListener('keydown', this._keydownHandler, false);
      window.removeEventListener('resize', this._resizeHandler, false);
      this.stageElem.innerHTML = '';
      this.grid.tiles = null;
      this.time = null;
    }
  }

  g.addState(new StatePlay());
})();
