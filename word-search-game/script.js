class WordSearchGame {
    constructor() {
        this.gridSize = 15;
        this.grid = [];
        this.words = [];
        this.foundWords = [];
        this.currentLevel = 1;
        this.currentStage = 1;
        this.timer = 0;
        this.timerInterval = null;
        this.isSelecting = false;
        this.startCell = null;
        this.selectedCells = [];
        this.wordLists = {
            1: {
                1: ['CAT', 'DOG', 'BIRD', 'FISH', 'LION', 'BEAR', 'WOLF', 'DEER', 'FROG', 'DUCK'],
                2: ['TIGER', 'EAGLE', 'SHARK', 'HORSE', 'SNAKE', 'MOUSE', 'RABBIT', 'TURTLE', 'MONKEY', 'ZEBRA'],
                3: ['ELEPHANT', 'GIRAFFE', 'PENGUIN', 'DOLPHIN', 'OCTOPUS', 'BUTTERFLY', 'KANGAROO', 'LEOPARD', 'CHEETAH', 'RHINOCEROS']
            },
            2: {
                1: ['APPLE', 'GRAPE', 'ORANGE', 'BANANA', 'CHERRY', 'LEMON', 'PEACH', 'BERRY', 'MANGO', 'MELON'],
                2: ['STRAWBERRY', 'PINEAPPLE', 'BLUEBERRY', 'RASPBERRY', 'BLACKBERRY', 'WATERMELON', 'GRAPEFRUIT', 'TANGERINE', 'COCONUT', 'PAPAYA'],
                3: ['POMEGRANATE', 'DRAGONFRUIT', 'PASSIONFRUIT', 'STARFRUIT', 'KIWIFRUIT', 'CANTALOUPE', 'HONEYDEW', 'CRANBERRY', 'GOOSEBERRY', 'ELDERBERRY']
            },
            3: {
                1: ['COMPUTER', 'KEYBOARD', 'MOUSE', 'SCREEN', 'LAPTOP', 'TABLET', 'PHONE', 'CAMERA', 'PRINTER', 'SPEAKER'],
                2: ['SMARTPHONE', 'HEADPHONES', 'MICROPHONE', 'WEBCAM', 'ROUTER', 'MODEM', 'SCANNER', 'PROJECTOR', 'MONITOR', 'CHARGER'],
                3: ['MOTHERBOARD', 'PROCESSOR', 'GRAPHICS', 'MEMORY', 'STORAGE', 'BLUETOOTH', 'WIRELESS', 'ETHERNET', 'SOFTWARE', 'HARDWARE']
            },
            4: {
                1: ['JAVASCRIPT', 'PYTHON', 'CODING', 'PROGRAM', 'FUNCTION', 'VARIABLE', 'ARRAY', 'OBJECT', 'STRING', 'NUMBER'],
                2: ['ALGORITHM', 'DATABASE', 'FRAMEWORK', 'LIBRARY', 'DEBUGGING', 'COMPILER', 'INTERPRETER', 'SYNTAX', 'BOOLEAN', 'INTEGER'],
                3: ['PROGRAMMING', 'DEVELOPMENT', 'ARCHITECTURE', 'OPTIMIZATION', 'REFACTORING', 'DEPLOYMENT', 'REPOSITORY', 'VERSION', 'CONTROL', 'TESTING']
            },
            5: {
                1: ['ADVENTURE', 'CHALLENGE', 'DISCOVERY', 'JOURNEY', 'TREASURE', 'MYSTERY', 'QUEST', 'EXPLORE', 'WONDER', 'MAGIC'],
                2: ['EXPEDITION', 'EXPLORATION', 'INVESTIGATION', 'REVELATION', 'ACHIEVEMENT', 'ACCOMPLISHMENT', 'BREAKTHROUGH', 'TRIUMPH', 'VICTORY', 'SUCCESS'],
                3: ['EXTRAORDINARY', 'MAGNIFICENT', 'SPECTACULAR', 'PHENOMENAL', 'INCREDIBLE', 'OUTSTANDING', 'REMARKABLE', 'EXCEPTIONAL', 'LEGENDARY', 'UNFORGETTABLE']
            }
        };
        this.init();
    }

    init() {
        this.createGrid();
        this.generatePuzzle();
        this.setupEventListeners();
        this.startTimer();
        this.updateDisplay();
    }

    createGrid() {
        const gridElement = document.getElementById('word-grid');
        gridElement.innerHTML = '';
        gridElement.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        
        this.grid = Array(this.gridSize).fill().map(() => Array(this.gridSize).fill(''));
        
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.dataset.row = i;
                cell.dataset.col = j;
                gridElement.appendChild(cell);
            }
        }
    }

    generatePuzzle() {
        this.words = [...this.wordLists[this.currentLevel][this.currentStage]];
        this.foundWords = [];
        this.fillGridWithRandom();
        this.placeWords();
        this.displayWords();
        this.renderGrid();
    }

    fillGridWithRandom() {
        const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        for (let i = 0; i < this.gridSize; i++) {
            for (let j = 0; j < this.gridSize; j++) {
                this.grid[i][j] = letters[Math.floor(Math.random() * letters.length)];
            }
        }
    }

    placeWords() {
        const directions = [
            [0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]
        ];

        this.words.forEach(word => {
            let placed = false;
            let attempts = 0;
            
            while (!placed && attempts < 100) {
                const direction = directions[Math.floor(Math.random() * directions.length)];
                const startRow = Math.floor(Math.random() * this.gridSize);
                const startCol = Math.floor(Math.random() * this.gridSize);
                
                if (this.canPlaceWord(word, startRow, startCol, direction)) {
                    this.placeWord(word, startRow, startCol, direction);
                    placed = true;
                }
                attempts++;
            }
        });
    }

    canPlaceWord(word, row, col, direction) {
        for (let i = 0; i < word.length; i++) {
            const newRow = row + direction[0] * i;
            const newCol = col + direction[1] * i;
            
            if (newRow < 0 || newRow >= this.gridSize || newCol < 0 || newCol >= this.gridSize) {
                return false;
            }
        }
        return true;
    }

    placeWord(word, row, col, direction) {
        for (let i = 0; i < word.length; i++) {
            const newRow = row + direction[0] * i;
            const newCol = col + direction[1] * i;
            this.grid[newRow][newCol] = word[i];
        }
    }

    renderGrid() {
        const cells = document.querySelectorAll('.grid-cell');
        cells.forEach((cell, index) => {
            const row = Math.floor(index / this.gridSize);
            const col = index % this.gridSize;
            cell.textContent = this.grid[row][col];
        });
    }

    displayWords() {
        const wordsList = document.getElementById('words-list');
        wordsList.innerHTML = '';
        
        this.words.forEach(word => {
            const wordElement = document.createElement('div');
            wordElement.className = 'word-item';
            wordElement.textContent = word;
            wordElement.dataset.word = word;
            wordsList.appendChild(wordElement);
        });
    }

    setupEventListeners() {
        const gridElement = document.getElementById('word-grid');
        
        gridElement.addEventListener('mousedown', (e) => this.startSelection(e));
        gridElement.addEventListener('mouseover', (e) => this.updateSelection(e));
        gridElement.addEventListener('mouseup', () => this.endSelection());
        
        // Touch events for mobile
        gridElement.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            if (element && element.classList.contains('grid-cell')) {
                this.startSelection({target: element});
            }
        });
        
        gridElement.addEventListener('touchmove', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const element = document.elementFromPoint(touch.clientX, touch.clientY);
            if (element && element.classList.contains('grid-cell')) {
                this.updateSelection({target: element});
            }
        });
        
        gridElement.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.endSelection();
        });
    }

    startSelection(e) {
        if (!e.target.classList.contains('grid-cell')) return;
        
        this.isSelecting = true;
        this.startCell = e.target;
        this.selectedCells = [e.target];
        this.clearSelection();
        e.target.classList.add('selected');
    }

    updateSelection(e) {
        if (!this.isSelecting || !e.target.classList.contains('grid-cell')) return;
        
        const endCell = e.target;
        this.selectedCells = this.getLineCells(this.startCell, endCell);
        
        this.clearSelection();
        this.selectedCells.forEach(cell => cell.classList.add('selected'));
    }

    endSelection() {
        if (!this.isSelecting) return;
        
        this.isSelecting = false;
        const word = this.selectedCells.map(cell => cell.textContent).join('');
        const reverseWord = word.split('').reverse().join('');
        
        if (this.words.includes(word) || this.words.includes(reverseWord)) {
            const foundWord = this.words.includes(word) ? word : reverseWord;
            this.markWordFound(foundWord);
        }
        
        this.clearSelection();
    }

    getLineCells(startCell, endCell) {
        const startRow = parseInt(startCell.dataset.row);
        const startCol = parseInt(startCell.dataset.col);
        const endRow = parseInt(endCell.dataset.row);
        const endCol = parseInt(endCell.dataset.col);
        
        const cells = [];
        const rowDiff = endRow - startRow;
        const colDiff = endCol - startCol;
        
        if (rowDiff === 0 || colDiff === 0 || Math.abs(rowDiff) === Math.abs(colDiff)) {
            const steps = Math.max(Math.abs(rowDiff), Math.abs(colDiff));
            const rowStep = steps === 0 ? 0 : rowDiff / steps;
            const colStep = steps === 0 ? 0 : colDiff / steps;
            
            for (let i = 0; i <= steps; i++) {
                const row = startRow + Math.round(rowStep * i);
                const col = startCol + Math.round(colStep * i);
                const cell = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
                if (cell) cells.push(cell);
            }
        }
        
        return cells;
    }

    clearSelection() {
        document.querySelectorAll('.grid-cell.selected').forEach(cell => {
            cell.classList.remove('selected');
        });
    }

    markWordFound(word) {
        if (this.foundWords.includes(word)) return;
        
        this.foundWords.push(word);
        this.selectedCells.forEach(cell => cell.classList.add('found'));
        
        const wordElement = document.querySelector(`[data-word="${word}"]`);
        if (wordElement) wordElement.classList.add('found');
        
        this.updateDisplay();
        
        if (this.foundWords.length === this.words.length) {
            this.levelComplete();
        }
    }

    updateDisplay() {
        document.getElementById('found-count').textContent = this.foundWords.length;
        document.getElementById('level').textContent = this.currentLevel;
        document.getElementById('stage').textContent = this.currentStage;
    }

    startTimer() {
        this.timer = 0;
        this.timerInterval = setInterval(() => {
            this.timer++;
            const minutes = Math.floor(this.timer / 60).toString().padStart(2, '0');
            const seconds = (this.timer % 60).toString().padStart(2, '0');
            document.getElementById('timer').textContent = `${minutes}:${seconds}`;
        }, 1000);
    }

    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    levelComplete() {
        this.stopTimer();
        const isLastStage = this.currentStage === 3;
        const title = isLastStage ? 'Level Complete!' : 'Stage Complete!';
        document.getElementById('message-title').textContent = title;
        document.getElementById('message-text').textContent = `Great job! You found all words in ${Math.floor(this.timer / 60)}:${(this.timer % 60).toString().padStart(2, '0')}`;
        document.getElementById('game-message').style.display = 'flex';
    }

    nextLevel() {
        if (this.currentStage < 3) {
            this.currentStage++;
            this.newGame();
        } else if (this.currentLevel < 5) {
            this.currentLevel++;
            this.currentStage = 1;
            this.newGame();
        } else {
            document.getElementById('message-title').textContent = 'Game Complete!';
            document.getElementById('message-text').textContent = 'Congratulations! You completed all levels and stages!';
        }
        document.getElementById('game-message').style.display = 'none';
    }

    showHint() {
        const unFoundWords = this.words.filter(word => !this.foundWords.includes(word));
        if (unFoundWords.length === 0) return;
        
        const hintWord = unFoundWords[Math.floor(Math.random() * unFoundWords.length)];
        const wordElement = document.querySelector(`[data-word="${hintWord}"]`);
        if (wordElement) {
            wordElement.style.background = 'var(--accent-red)';
            wordElement.style.color = 'white';
            setTimeout(() => {
                wordElement.style.background = '';
                wordElement.style.color = '';
            }, 2000);
        }
    }

    newGame() {
        this.stopTimer();
        this.foundWords = [];
        document.getElementById('game-message').style.display = 'none';
        this.generatePuzzle();
        this.startTimer();
        this.updateDisplay();
    }
}

// Global functions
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

function showHint() {
    game.showHint();
}

function nextLevel() {
    game.nextLevel();
}

// Initialize game
let game;
document.addEventListener('DOMContentLoaded', function() {
    const savedTheme = localStorage.getItem('theme');
    const themeBtn = document.getElementById('themeBtn');
    
    if (savedTheme === 'light') {
        document.body.setAttribute('data-theme', 'light');
        themeBtn.textContent = '☀️';
    }
    
    game = new WordSearchGame();
});