class SudokuGame {
    constructor() {
        this.grid = Array(81).fill(0);
        this.solution = Array(81).fill(0);
        this.selectedCell = null;
        this.mistakes = 0;
        this.startTime = null;
        this.elapsedTime = 0;
        this.timerInterval = null;
        this.isPaused = false;
        this.history = [];
        this.notesMode = false;
        this.hintsUsed = 0;
        this.maxHints = 0;
        
        this.initializeElements();
        this.generateGrid();
        this.loadHistory();
        this.newGame();
    }

    initializeElements() {
        this.gridElement = document.getElementById('sudokuGrid');
        this.timerElement = document.querySelector('.timer');
        this.mistakesElement = document.querySelector('.mistakes');
        this.difficultySelect = document.querySelector('.difficulty-select');
        
        // Generate grid cells
        for (let i = 0; i < 81; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            cell.addEventListener('click', () => this.selectCell(i));
            this.gridElement.appendChild(cell);
        }
        
        this.cells = document.querySelectorAll('.cell');
        
        // Event listeners
        // Removed duplicate theme toggle - using navbar theme toggle
        document.getElementById('newGame').addEventListener('click', () => this.newGame());
        document.getElementById('hint').addEventListener('click', () => this.giveHint());
        document.getElementById('history').addEventListener('click', () => this.showHistory());
        document.getElementById('undo').addEventListener('click', () => this.undo());
        document.getElementById('notes').addEventListener('click', () => this.toggleNotes());
        document.getElementById('check').addEventListener('click', () => this.checkSolution());
        document.getElementById('pause').addEventListener('click', () => this.togglePause());
        document.getElementById('closeHistory').addEventListener('click', () => this.hideHistory());
        document.getElementById('clearHistory').addEventListener('click', () => this.clearHistory());
        
        document.querySelectorAll('.number-btn').forEach(btn => {
            btn.addEventListener('click', () => this.inputNumber(parseInt(btn.dataset.number)));
        });
        
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }

    generateGrid() {
        // Simple Sudoku generator
        this.solution = this.generateCompleteSudoku();
        this.grid = [...this.solution];
        
        const difficulty = this.difficultySelect.value;
        const cellsToRemove = {
            easy: 40,
            medium: 50,
            hard: 60,
            expert: 70
        }[difficulty];
        
        // Remove cells to create puzzle
        const positions = Array.from({length: 81}, (_, i) => i);
        for (let i = 0; i < cellsToRemove; i++) {
            const randomIndex = Math.floor(Math.random() * positions.length);
            const pos = positions.splice(randomIndex, 1)[0];
            this.grid[pos] = 0;
        }
    }

    generateCompleteSudoku() {
        const grid = Array(81).fill(0);
        this.fillGrid(grid);
        return grid;
    }

    fillGrid(grid) {
        const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        
        for (let i = 0; i < 81; i++) {
            if (grid[i] === 0) {
                numbers.sort(() => Math.random() - 0.5);
                
                for (let num of numbers) {
                    if (this.isValidMove(grid, i, num)) {
                        grid[i] = num;
                        if (this.fillGrid(grid)) return true;
                        grid[i] = 0;
                    }
                }
                return false;
            }
        }
        return true;
    }

    isValidMove(grid, pos, num) {
        const row = Math.floor(pos / 9);
        const col = pos % 9;
        
        // Check row
        for (let c = 0; c < 9; c++) {
            if (grid[row * 9 + c] === num) return false;
        }
        
        // Check column
        for (let r = 0; r < 9; r++) {
            if (grid[r * 9 + col] === num) return false;
        }
        
        // Check 3x3 box
        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        for (let r = boxRow; r < boxRow + 3; r++) {
            for (let c = boxCol; c < boxCol + 3; c++) {
                if (grid[r * 9 + c] === num) return false;
            }
        }
        
        return true;
    }

    newGame() {
        this.generateGrid();
        this.selectedCell = null;
        this.mistakes = 0;
        this.startTime = Date.now();
        this.elapsedTime = 0;
        this.isPaused = false;
        this.history = [];
        this.notesMode = false;
        this.hintsUsed = 0;
        this.maxHints = {
            easy: 5,
            medium: 3,
            hard: 2,
            expert: 1
        }[this.difficultySelect.value];
        
        this.updateDisplay();
        this.startTimer();
        this.updateHintButton();
        
        document.getElementById('notes').textContent = 'Notes';
        document.getElementById('pause').textContent = 'Pause';
        
        const pauseOverlay = document.querySelector('.paused');
        if (pauseOverlay) pauseOverlay.remove();
    }

    selectCell(index) {
        if (this.isPaused) return;
        
        this.cells.forEach(cell => cell.classList.remove('selected'));
        this.selectedCell = index;
        this.cells[index].classList.add('selected');
    }

    inputNumber(num) {
        if (this.selectedCell === null || this.isPaused) return;
        if (this.solution[this.selectedCell] !== 0 && this.grid[this.selectedCell] !== 0) return;
        
        const oldValue = this.grid[this.selectedCell];
        this.history.push({cell: this.selectedCell, oldValue, newValue: num});
        
        if (num === 0) {
            this.grid[this.selectedCell] = 0;
        } else {
            this.grid[this.selectedCell] = num;
            
            if (this.solution[this.selectedCell] !== num) {
                this.mistakes++;
                this.cells[this.selectedCell].classList.add('error');
                setTimeout(() => this.cells[this.selectedCell].classList.remove('error'), 500);
                
                if (this.mistakes >= 3) {
                    this.gameOver();
                    return;
                }
            }
        }
        
        this.updateDisplay();
        
        if (this.checkWin()) {
            this.gameWon();
        }
    }

    undo() {
        if (this.history.length === 0 || this.isPaused) return;
        
        const lastMove = this.history.pop();
        this.grid[lastMove.cell] = lastMove.oldValue;
        this.updateDisplay();
    }

    giveHint() {
        if (this.isPaused || this.hintsUsed >= this.maxHints) return;
        
        const emptyCells = [];
        for (let i = 0; i < 81; i++) {
            if (this.grid[i] === 0) emptyCells.push(i);
        }
        
        if (emptyCells.length > 0) {
            const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.grid[randomCell] = this.solution[randomCell];
            this.hintsUsed++;
            this.updateDisplay();
            this.updateHintButton();
            
            if (this.checkWin()) {
                this.gameWon();
            }
        }
    }

    toggleNotes() {
        this.notesMode = !this.notesMode;
        document.getElementById('notes').textContent = this.notesMode ? 'Exit Notes' : 'Notes';
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        
        if (this.isPaused) {
            clearInterval(this.timerInterval);
            document.getElementById('pause').textContent = 'Resume';
            
            const overlay = document.createElement('div');
            overlay.className = 'paused';
            overlay.textContent = 'PAUSED';
            document.querySelector('.grid-container').style.position = 'relative';
            document.querySelector('.grid-container').appendChild(overlay);
        } else {
            this.startTimer();
            document.getElementById('pause').textContent = 'Pause';
            
            const overlay = document.querySelector('.paused');
            if (overlay) overlay.remove();
        }
    }

    checkSolution() {
        if (this.isPaused) return;
        
        for (let i = 0; i < 81; i++) {
            if (this.grid[i] !== this.solution[i]) {
                if (this.grid[i] !== 0) {
                    this.cells[i].classList.add('error');
                    setTimeout(() => this.cells[i].classList.remove('error'), 1000);
                }
            }
        }
    }

    checkWin() {
        return this.grid.every((cell, i) => cell === this.solution[i]);
    }

    gameWon() {
        clearInterval(this.timerInterval);
        
        const gameData = {
            difficulty: this.difficultySelect.value,
            time: this.elapsedTime,
            mistakes: this.mistakes,
            date: new Date().toLocaleDateString()
        };
        
        this.saveGameHistory(gameData);
        
        setTimeout(() => {
            alert(`Congratulations! You completed the puzzle in ${this.formatTime(this.elapsedTime)} with ${this.mistakes} mistakes!`);
        }, 500);
    }

    gameOver() {
        clearInterval(this.timerInterval);
        alert('Game Over! Too many mistakes. Try again!');
        this.newGame();
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.elapsedTime = Date.now() - this.startTime;
            this.timerElement.textContent = this.formatTime(this.elapsedTime);
        }, 1000);
    }

    formatTime(ms) {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        return `${minutes.toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
    }

    updateDisplay() {
        this.cells.forEach((cell, i) => {
            cell.textContent = this.grid[i] || '';
            cell.classList.toggle('given', this.solution[i] !== 0 && this.grid[i] !== 0);
        });
        
        this.mistakesElement.textContent = `${this.mistakes}/3`;
    }

    updateHintButton() {
        const hintBtn = document.getElementById('hint');
        const remaining = this.maxHints - this.hintsUsed;
        hintBtn.textContent = `Hint (${remaining})`;
        hintBtn.disabled = remaining === 0;
        hintBtn.style.opacity = remaining === 0 ? '0.5' : '1';
        hintBtn.style.cursor = remaining === 0 ? 'not-allowed' : 'pointer';
    }

    saveGameHistory(gameData) {
        let history = JSON.parse(localStorage.getItem('sudokuHistory') || '[]');
        history.push(gameData);
        localStorage.setItem('sudokuHistory', JSON.stringify(history));
    }

    loadHistory() {
        const history = JSON.parse(localStorage.getItem('sudokuHistory') || '[]');
        this.updateHistoryDisplay(history);
    }

    showHistory() {
        const history = JSON.parse(localStorage.getItem('sudokuHistory') || '[]');
        this.updateHistoryDisplay(history);
        document.getElementById('historyModal').style.display = 'flex';
    }

    hideHistory() {
        document.getElementById('historyModal').style.display = 'none';
    }

    updateHistoryDisplay(history) {
        const gamesPlayed = history.length;
        const bestTime = history.length > 0 ? Math.min(...history.map(g => g.time)) : 0;
        
        document.getElementById('gamesPlayed').textContent = gamesPlayed;
        document.getElementById('bestTime').textContent = bestTime > 0 ? this.formatTime(bestTime) : '--:--';
        
        const historyList = document.getElementById('historyList');
        historyList.innerHTML = '';
        
        history.slice(-10).reverse().forEach(game => {
            const item = document.createElement('div');
            item.className = 'history-item';
            item.innerHTML = `
                <div>
                    <div>${game.difficulty.toUpperCase()}</div>
                    <div style="font-size: 12px; color: var(--secondary-text);">${game.date}</div>
                </div>
                <div>
                    <div>${this.formatTime(game.time)}</div>
                    <div style="font-size: 12px; color: var(--secondary-text);">${game.mistakes} mistakes</div>
                </div>
            `;
            historyList.appendChild(item);
        });
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all game history?')) {
            localStorage.removeItem('sudokuHistory');
            this.updateHistoryDisplay([]);
        }
    }



    handleKeyPress(e) {
        if (this.isPaused) return;
        
        const num = parseInt(e.key);
        if (num >= 1 && num <= 9) {
            this.inputNumber(num);
        } else if (e.key === 'Backspace' || e.key === 'Delete') {
            this.inputNumber(0);
        }
    }
}

// Theme toggle function for navbar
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

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SudokuGame();
    
    // Load saved theme
    const savedTheme = localStorage.getItem('theme');
    const themeBtn = document.getElementById('themeBtn');
    
    if (savedTheme === 'light') {
        document.body.setAttribute('data-theme', 'light');
        themeBtn.textContent = '☀️';
    }
});