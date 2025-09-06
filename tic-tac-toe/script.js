let currentPlayer = 'X';
let gameBoard = ['', '', '', '', '', '', '', '', ''];
let gameActive = true;
let gameMode = 'friend';
let difficulty = 'easy';
let gameHistory = JSON.parse(localStorage.getItem('ticTacToeHistory')) || [];
let playerXName = 'Player X';
let playerOName = 'Player O';

const winningConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

function makeMove(index) {
    if (gameBoard[index] !== '' || !gameActive) return;
    
    gameBoard[index] = currentPlayer;
    document.querySelectorAll('.cell')[index].textContent = currentPlayer;
    
    if (checkWinner()) {
        const winnerName = getWinnerName(currentPlayer);
        document.getElementById('winnerMessage').textContent = `${winnerName} Wins!`;
        addToHistory(winnerName);
        gameActive = false;
        showGameEndOptions();
        return;
    }
    
    if (gameBoard.every(cell => cell !== '')) {
        document.getElementById('winnerMessage').textContent = "It's a Draw!";
        addToHistory('Draw');
        gameActive = false;
        showGameEndOptions();
        return;
    }
    
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    updatePlayerTurn();
    
    if (gameMode === 'computer' && currentPlayer === 'O' && gameActive) {
        setTimeout(computerMove, 500);
    }
}

function checkWinner() {
    return winningConditions.some(condition => {
        return condition.every(index => gameBoard[index] === currentPlayer);
    });
}

function resetGame() {
    currentPlayer = 'X';
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    updatePlayerTurn();
    document.getElementById('winnerMessage').textContent = '';
    document.getElementById('gameEndOptions').style.display = 'none';
    document.querySelectorAll('.cell').forEach(cell => cell.textContent = '');
}

function setGameMode(mode) {
    gameMode = mode;
    document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    const difficultySection = document.getElementById('difficultySection');
    if (mode === 'computer') {
        difficultySection.style.display = 'flex';
    } else {
        difficultySection.style.display = 'none';
    }
    
    updatePlayerInputs();
    updateStats();
    resetGame();
}

function setDifficulty(level) {
    difficulty = level;
    document.querySelectorAll('.diff-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
}

function updatePlayerTurn() {
    updatePlayerNames();
    const playerName = currentPlayer === 'X' ? playerXName : 
        (gameMode === 'computer' ? 'Computer' : playerOName);
    document.querySelector('.player-turn').textContent = `${playerName}'s Turn`;
}

function updatePlayerNames() {
    playerXName = document.getElementById('playerXName').value || 'Player X';
    playerOName = document.getElementById('playerOName').value || 'Player O';
}

function updatePlayerInputs() {
    const playerOInput = document.getElementById('playerOName');
    if (gameMode === 'computer') {
        playerOInput.value = 'Computer';
        playerOInput.disabled = true;
    } else {
        playerOInput.disabled = false;
        if (playerOInput.value === 'Computer') {
            playerOInput.value = 'Player O';
        }
    }
}

function getWinnerName(player) {
    updatePlayerNames();
    if (player === 'X') return playerXName;
    return gameMode === 'computer' ? 'Computer' : playerOName;
}

function showGameEndOptions() {
    document.getElementById('gameEndOptions').style.display = 'flex';
}

function newGame() {
    resetGame();
}

function nextRound() {
    currentPlayer = 'X';
    gameBoard = ['', '', '', '', '', '', '', '', ''];
    gameActive = true;
    updatePlayerTurn();
    document.getElementById('winnerMessage').textContent = '';
    document.getElementById('gameEndOptions').style.display = 'none';
    document.querySelectorAll('.cell').forEach(cell => cell.textContent = '');
}

function computerMove() {
    const emptyCells = gameBoard.map((cell, index) => cell === '' ? index : null).filter(val => val !== null);
    if (emptyCells.length === 0) return;
    
    let moveIndex;
    
    if (difficulty === 'easy') {
        moveIndex = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    } else if (difficulty === 'medium') {
        if (Math.random() < 0.7) {
            moveIndex = getBestMove() ?? emptyCells[Math.floor(Math.random() * emptyCells.length)];
        } else {
            moveIndex = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        }
    } else {
        moveIndex = getBestMove() ?? emptyCells[Math.floor(Math.random() * emptyCells.length)];
    }
    
    makeMove(moveIndex);
}

function getBestMove() {
    for (let i = 0; i < 9; i++) {
        if (gameBoard[i] === '') {
            gameBoard[i] = 'O';
            if (checkWinnerForPlayer('O')) {
                gameBoard[i] = '';
                return i;
            }
            gameBoard[i] = '';
        }
    }
    
    for (let i = 0; i < 9; i++) {
        if (gameBoard[i] === '') {
            gameBoard[i] = 'X';
            if (checkWinnerForPlayer('X')) {
                gameBoard[i] = '';
                return i;
            }
            gameBoard[i] = '';
        }
    }
    
    if (gameBoard[4] === '') return 4;
    
    const corners = [0, 2, 6, 8];
    const availableCorners = corners.filter(i => gameBoard[i] === '');
    if (availableCorners.length > 0) {
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }
    
    return null;
}

function checkWinnerForPlayer(player) {
    return winningConditions.some(condition => {
        return condition.every(index => gameBoard[index] === player);
    });
}

function addToHistory(result) {
    const timestamp = new Date().toLocaleString();
    gameHistory.unshift({ result, mode: gameMode, timestamp });
    if (gameHistory.length > 10) gameHistory.pop();
    localStorage.setItem('ticTacToeHistory', JSON.stringify(gameHistory));
    updateHistoryDisplay();
    updateStats();
}

function updateHistoryDisplay() {
    const historyList = document.getElementById('historyList');
    const clearBtn = document.getElementById('clearBtn');
    
    if (gameHistory.length === 0) {
        historyList.textContent = 'No games played yet';
        clearBtn.style.display = 'none';
        return;
    }
    
    historyList.innerHTML = gameHistory.map(game => 
        `<div class="history-item">${game.result} (${game.mode === 'computer' ? 'vs Computer' : 'vs Friend'}) - ${game.timestamp}</div>`
    ).join('');
    clearBtn.style.display = 'block';
}

function clearHistory() {
    gameHistory = [];
    localStorage.removeItem('ticTacToeHistory');
    updateHistoryDisplay();
    updateStats();
}

function updateStats() {
    updatePlayerNames();
    
    const totalGames = gameHistory.length;
    const playerXWins = gameHistory.filter(game => game.result === playerXName).length;
    const playerOWins = gameHistory.filter(game => 
        game.result === playerOName || game.result === 'Computer'
    ).length;
    
    const playerXPercent = totalGames > 0 ? Math.round((playerXWins / totalGames) * 100) : 0;
    const playerOPercent = totalGames > 0 ? Math.round((playerOWins / totalGames) * 100) : 0;
    
    document.getElementById('playerXStats').textContent = 
        `${playerXName}: ${playerXWins} wins (${playerXPercent}%)`;
    
    const playerODisplayName = gameMode === 'computer' ? 'Computer' : playerOName;
    document.getElementById('playerOStats').textContent = 
        `${playerODisplayName}: ${playerOWins} wins (${playerOPercent}%)`;
}

function toggleTheme() {
    document.body.classList.toggle('dark-theme');
    const themeToggle = document.querySelector('.theme-toggle');
    themeToggle.textContent = document.body.classList.contains('dark-theme') ? '☀️' : '🌙';
}

// Initialize
updateHistoryDisplay();
updatePlayerInputs();
updateStats();

// Add event listeners for name inputs
document.getElementById('playerXName').addEventListener('input', () => {
    updatePlayerTurn();
    updateStats();
});
document.getElementById('playerOName').addEventListener('input', () => {
    updatePlayerTurn();
    updateStats();
});