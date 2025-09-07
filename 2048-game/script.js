class Game2048 {
    constructor() {
        this.grid = [];
        this.score = 0;
        this.bestScore = localStorage.getItem('2048-best') || 0;
        this.size = 4;
        this.currentLevel = parseInt(localStorage.getItem('2048-level')) || 1;
        this.currentStage = parseInt(localStorage.getItem('2048-stage')) || 1;
        this.maxLevel = parseInt(localStorage.getItem('2048-max-level')) || 1;
        this.maxStage = parseInt(localStorage.getItem('2048-max-stage')) || 1;
        this.levels = this.initializeLevels();
        this.init();
    }

    init() {
        this.createGrid();
        this.addRandomTile();
        this.addRandomTile();
        this.updateDisplay();
        this.setupEventListeners();
        this.updateLevelDisplay();
        this.generateLevelSelector();
        document.getElementById('best').textContent = this.bestScore;
    }

    createGrid() {
        this.grid = Array(this.size).fill().map(() => Array(this.size).fill(0));
    }

    initializeLevels() {
        return {
            1: { stages: 3, goal: 2048, startTiles: 2, name: "Beginner" },
            2: { stages: 4, goal: 4096, startTiles: 3, name: "Intermediate" },
            3: { stages: 5, goal: 8192, startTiles: 4, name: "Advanced" },
            4: { stages: 6, goal: 16384, startTiles: 5, name: "Expert" },
            5: { stages: 7, goal: 32768, startTiles: 6, name: "Master" }
        };
    }

    addRandomTile() {
        const emptyCells = [];
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] === 0) {
                    emptyCells.push({x: i, y: j});
                }
            }
        }
        
        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            const level = this.levels[this.currentLevel];
            const probability = this.currentLevel > 2 ? 0.8 : 0.9;
            this.grid[randomCell.x][randomCell.y] = Math.random() < probability ? 2 : 4;
        }
    }

    updateDisplay() {
        const container = document.getElementById('tile-container');
        container.innerHTML = '';
        
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] !== 0) {
                    const tile = document.createElement('div');
                    tile.className = `tile tile-${this.grid[i][j]}`;
                    tile.textContent = this.grid[i][j];
                    tile.style.left = `${j * 85}px`;
                    tile.style.top = `${i * 85}px`;
                    container.appendChild(tile);
                }
            }
        }
        
        document.getElementById('score').textContent = this.score;
        
        if (this.score > this.bestScore) {
            this.bestScore = this.score;
            localStorage.setItem('2048-best', this.bestScore);
            document.getElementById('best').textContent = this.bestScore;
        }
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                e.preventDefault();
                this.handleMove(e.key);
            }
        });

        // Touch events for mobile
        let startX, startY;
        document.addEventListener('touchstart', (e) => {
            startX = e.touches[0].clientX;
            startY = e.touches[0].clientY;
        });

        document.addEventListener('touchend', (e) => {
            if (!startX || !startY) return;
            
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            
            const diffX = startX - endX;
            const diffY = startY - endY;
            
            if (Math.abs(diffX) > Math.abs(diffY)) {
                if (diffX > 0) this.handleMove('ArrowLeft');
                else this.handleMove('ArrowRight');
            } else {
                if (diffY > 0) this.handleMove('ArrowUp');
                else this.handleMove('ArrowDown');
            }
            
            startX = startY = null;
        });
    }

    handleMove(direction) {
        const previousGrid = this.grid.map(row => [...row]);
        let moved = false;

        switch (direction) {
            case 'ArrowLeft':
                moved = this.moveLeft();
                break;
            case 'ArrowRight':
                moved = this.moveRight();
                break;
            case 'ArrowUp':
                moved = this.moveUp();
                break;
            case 'ArrowDown':
                moved = this.moveDown();
                break;
        }

        if (moved) {
            this.addRandomTile();
            this.updateDisplay();
            
            if (this.checkWin()) {
                const isLastStage = this.currentStage === this.levels[this.currentLevel].stages;
                const isLastLevel = this.currentLevel === 5;
                
                if (isLastLevel && isLastStage) {
                    this.showMessage('Game Complete!', 'Congratulations! You\'ve mastered all levels!');
                } else if (isLastStage) {
                    this.showMessage('Level Complete!', `Level ${this.currentLevel} completed! Moving to next level.`);
                } else {
                    this.showMessage('Stage Complete!', `Stage ${this.currentStage} completed! Next stage unlocked.`);
                }
            } else if (this.checkGameOver()) {
                this.showMessage('Game Over!', 'No more moves available. Try again?');
            }
        }
    }

    moveLeft() {
        let moved = false;
        for (let i = 0; i < this.size; i++) {
            const row = this.grid[i].filter(val => val !== 0);
            for (let j = 0; j < row.length - 1; j++) {
                if (row[j] === row[j + 1]) {
                    row[j] *= 2;
                    this.score += row[j];
                    row.splice(j + 1, 1);
                }
            }
            while (row.length < this.size) {
                row.push(0);
            }
            if (JSON.stringify(this.grid[i]) !== JSON.stringify(row)) {
                moved = true;
            }
            this.grid[i] = row;
        }
        return moved;
    }

    moveRight() {
        let moved = false;
        for (let i = 0; i < this.size; i++) {
            const row = this.grid[i].filter(val => val !== 0);
            for (let j = row.length - 1; j > 0; j--) {
                if (row[j] === row[j - 1]) {
                    row[j] *= 2;
                    this.score += row[j];
                    row.splice(j - 1, 1);
                    j--;
                }
            }
            while (row.length < this.size) {
                row.unshift(0);
            }
            if (JSON.stringify(this.grid[i]) !== JSON.stringify(row)) {
                moved = true;
            }
            this.grid[i] = row;
        }
        return moved;
    }

    moveUp() {
        let moved = false;
        for (let j = 0; j < this.size; j++) {
            const column = [];
            for (let i = 0; i < this.size; i++) {
                if (this.grid[i][j] !== 0) {
                    column.push(this.grid[i][j]);
                }
            }
            for (let i = 0; i < column.length - 1; i++) {
                if (column[i] === column[i + 1]) {
                    column[i] *= 2;
                    this.score += column[i];
                    column.splice(i + 1, 1);
                }
            }
            while (column.length < this.size) {
                column.push(0);
            }
            for (let i = 0; i < this.size; i++) {
                if (this.grid[i][j] !== column[i]) {
                    moved = true;
                }
                this.grid[i][j] = column[i];
            }
        }
        return moved;
    }

    moveDown() {
        let moved = false;
        for (let j = 0; j < this.size; j++) {
            const column = [];
            for (let i = 0; i < this.size; i++) {
                if (this.grid[i][j] !== 0) {
                    column.push(this.grid[i][j]);
                }
            }
            for (let i = column.length - 1; i > 0; i--) {
                if (column[i] === column[i - 1]) {
                    column[i] *= 2;
                    this.score += column[i];
                    column.splice(i - 1, 1);
                    i--;
                }
            }
            while (column.length < this.size) {
                column.unshift(0);
            }
            for (let i = 0; i < this.size; i++) {
                if (this.grid[i][j] !== column[i]) {
                    moved = true;
                }
                this.grid[i][j] = column[i];
            }
        }
        return moved;
    }

    checkWin() {
        const goal = this.levels[this.currentLevel].goal;
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] >= goal) {
                    return true;
                }
            }
        }
        return false;
    }

    checkGameOver() {
        // Check for empty cells
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] === 0) {
                    return false;
                }
            }
        }

        // Check for possible merges
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                const current = this.grid[i][j];
                if ((i < this.size - 1 && this.grid[i + 1][j] === current) ||
                    (j < this.size - 1 && this.grid[i][j + 1] === current)) {
                    return false;
                }
            }
        }
        return true;
    }

    showMessage(title, text) {
        document.getElementById('message-title').textContent = title;
        document.getElementById('message-text').textContent = text;
        document.getElementById('game-message').style.display = 'flex';
        
        if (title === 'Stage Complete!' || title === 'Level Complete!') {
            this.unlockNextStage();
        }
    }

    newGame() {
        this.score = 0;
        this.createGrid();
        const startTiles = this.levels[this.currentLevel].startTiles;
        for (let i = 0; i < startTiles; i++) {
            this.addRandomTile();
        }
        this.updateDisplay();
        this.updateLevelDisplay();
        document.getElementById('game-message').style.display = 'none';
    }

    updateLevelDisplay() {
        document.getElementById('level').textContent = this.currentLevel;
        document.getElementById('stage').textContent = this.currentStage;
        const goal = this.levels[this.currentLevel].goal;
        document.getElementById('level-goal').innerHTML = `Get to <strong>${goal}</strong> to complete this stage!`;
        
        const progress = (this.currentStage - 1) / this.levels[this.currentLevel].stages * 100;
        document.getElementById('progress-fill').style.width = `${progress}%`;
    }

    unlockNextStage() {
        if (this.currentStage < this.levels[this.currentLevel].stages) {
            this.currentStage++;
            localStorage.setItem('2048-stage', this.currentStage);
            if (this.currentStage > this.maxStage) {
                this.maxStage = this.currentStage;
                localStorage.setItem('2048-max-stage', this.maxStage);
            }
        } else if (this.currentLevel < 5) {
            this.currentLevel++;
            this.currentStage = 1;
            localStorage.setItem('2048-level', this.currentLevel);
            localStorage.setItem('2048-stage', this.currentStage);
            if (this.currentLevel > this.maxLevel) {
                this.maxLevel = this.currentLevel;
                localStorage.setItem('2048-max-level', this.maxLevel);
            }
        }
        this.generateLevelSelector();
    }

    selectLevelStage(level, stage) {
        if (level <= this.maxLevel && (level < this.maxLevel || stage <= this.maxStage)) {
            this.currentLevel = level;
            this.currentStage = stage;
            localStorage.setItem('2048-level', level);
            localStorage.setItem('2048-stage', stage);
            this.newGame();
            this.closeLevelSelector();
        }
    }

    generateLevelSelector() {
        const grid = document.getElementById('levels-grid');
        grid.innerHTML = '';
        
        for (let level = 1; level <= 5; level++) {
            const levelDiv = document.createElement('div');
            levelDiv.className = 'level-group';
            levelDiv.innerHTML = `<h4>Level ${level} - ${this.levels[level].name}</h4>`;
            
            const stagesDiv = document.createElement('div');
            stagesDiv.className = 'stages-row';
            
            for (let stage = 1; stage <= this.levels[level].stages; stage++) {
                const stageBtn = document.createElement('button');
                stageBtn.className = 'stage-btn';
                stageBtn.textContent = stage;
                
                const isUnlocked = level < this.maxLevel || (level === this.maxLevel && stage <= this.maxStage);
                const isCurrent = level === this.currentLevel && stage === this.currentStage;
                
                if (isCurrent) stageBtn.classList.add('current');
                if (!isUnlocked) stageBtn.classList.add('locked');
                
                if (isUnlocked) {
                    stageBtn.onclick = () => this.selectLevelStage(level, stage);
                }
                
                stagesDiv.appendChild(stageBtn);
            }
            
            levelDiv.appendChild(stagesDiv);
            grid.appendChild(levelDiv);
        }
    }

    closeLevelSelector() {
        document.getElementById('level-selector').style.display = 'none';
    }
}

// Theme toggle function
function toggleTheme() {
    const body = document.body;
    const themeBtn = document.getElementById('themeBtn');
    
    if (body.getAttribute('data-theme') === 'light') {
        body.removeAttribute('data-theme');
        themeBtn.textContent = '🌙';
        localStorage.setItem('theme', 'dark');
    } else {
        body.setAttribute('data-theme', 'light');
        themeBtn.textContent = '☀️';
        localStorage.setItem('theme', 'light');
    }
}

function goHome() {
    window.location.href = '../index.html';
}

function newGame() {
    game.newGame();
}

function selectLevel() {
    document.getElementById('level-selector').style.display = 'flex';
}

function closeLevelSelector() {
    game.closeLevelSelector();
}

// Initialize game
let game;
document.addEventListener('DOMContentLoaded', function() {
    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    const themeBtn = document.getElementById('themeBtn');
    
    if (savedTheme === 'light') {
        document.body.setAttribute('data-theme', 'light');
        themeBtn.textContent = '☀️';
    }
    
    // Start game
    game = new Game2048();
});