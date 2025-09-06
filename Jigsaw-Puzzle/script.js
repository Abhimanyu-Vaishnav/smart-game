let gameState = {
    size: 4,
    tiles: [],
    emptyIndex: 15,
    moves: 0,
    timer: 0,
    timerInterval: null,
    isPlaying: false,
    puzzleType: 'numbers',
    selectedImage: 'gradient'
};

let winHistory = JSON.parse(localStorage.getItem('jigsawWinHistory')) || null;

const images = {
    gradient: "linear-gradient(45deg, #ff6b6b, #4ecdc4)",
    nature: "linear-gradient(45deg, #34a853, #16a34a, #166534)",
    space: "radial-gradient(circle, #312e81, #0f0f23)",
    ocean: "linear-gradient(to bottom, #06b6d4, #0e7490)",
    sunset: "linear-gradient(to bottom, #f97316, #dc2626, #991b1b)",
    custom: ""
};

// Initialize game
function initGame() {
    const size = gameState.size;
    // Create solved state (0 to size*size-2, then null for empty)
    gameState.tiles = Array.from({length: size * size - 1}, (_, i) => i);
    gameState.tiles.push(null); // empty slot
    gameState.emptyIndex = size * size - 1;
    gameState.moves = 0;
    gameState.timer = 0;
    gameState.isPlaying = false;
    gameState.puzzleType = document.getElementById('puzzleType').value;
    gameState.selectedImage = document.getElementById('imageChoice').value;
    
    // Auto-shuffle to start with random position
    shufflePuzzleInternal();
    
    updateDisplay();
    updateWinHistory();
    renderPuzzle();
}

// Render puzzle grid
function renderPuzzle() {
    const grid = document.getElementById('puzzle-grid');
    const size = gameState.size;
    
    grid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    grid.style.gridTemplateRows = `repeat(${size}, 1fr)`;
    grid.innerHTML = '';
    
    gameState.tiles.forEach((tile, index) => {
        const piece = document.createElement('div');
        piece.className = tile === null ? 'puzzle-piece empty-slot' : 'puzzle-piece';
        piece.dataset.position = index;
        
        if (tile !== null) {
            if (gameState.puzzleType === 'numbers') {
                piece.textContent = tile + 1;
            } else {
                piece.classList.add('image-mode');
                const imageUrl = images[gameState.selectedImage] || images.gradient;
                piece.style.background = imageUrl;
                const row = Math.floor(tile / size);
                const col = tile % size;
                piece.style.backgroundPosition = `-${col * 100}% -${row * 100}%`;
                piece.style.backgroundSize = `${size * 100}% ${size * 100}%`;
                piece.dataset.position = tile + 1;
            }
            piece.onclick = () => moveTile(index);
        }
        
        grid.appendChild(piece);
    });
    
    updatePreview();
    updatePositionGuide();
}

// Move tile logic
function moveTile(index) {
    if (!canMove(index)) return;
    
    if (!gameState.isPlaying) {
        startTimer();
        gameState.isPlaying = true;
    }
    
    // Swap tile with empty slot
    [gameState.tiles[index], gameState.tiles[gameState.emptyIndex]] = 
    [gameState.tiles[gameState.emptyIndex], gameState.tiles[index]];
    
    gameState.emptyIndex = index;
    gameState.moves++;
    
    updateDisplay();
    renderPuzzle();
    
    if (checkWin()) {
        stopTimer();
        gameState.isPlaying = false;
        setTimeout(() => showWinModal(), 300);
    }
}

// Check if tile can move
function canMove(index) {
    const size = gameState.size;
    const row = Math.floor(index / size);
    const col = index % size;
    const emptyRow = Math.floor(gameState.emptyIndex / size);
    const emptyCol = gameState.emptyIndex % size;
    
    return (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
           (Math.abs(col - emptyCol) === 1 && row === emptyRow);
}

// Check win condition
function checkWin() {
    // Check if all tiles are in correct position (0,1,2...n-1,null)
    for (let i = 0; i < gameState.tiles.length - 1; i++) {
        if (gameState.tiles[i] !== i) return false;
    }
    return gameState.tiles[gameState.tiles.length - 1] === null;
}

// Show win modal
function showWinModal() {
    const modal = document.getElementById('winModal');
    const winMessage = document.getElementById('winMessage');
    const winMoves = document.getElementById('winMoves');
    const winTime = document.getElementById('winTime');
    
    const puzzleType = gameState.puzzleType === 'numbers' ? 'Number' : 'Image';
    const difficulty = gameState.size === 3 ? 'Easy' : gameState.size === 4 ? 'Medium' : 'Hard';
    
    winMessage.textContent = `You solved the ${difficulty} ${puzzleType} puzzle!`;
    winMoves.textContent = gameState.moves;
    winTime.textContent = formatTime(gameState.timer);
    
    // Save win to history
    winHistory = {
        puzzleType: puzzleType,
        difficulty: difficulty,
        moves: gameState.moves,
        time: formatTime(gameState.timer),
        date: new Date().toLocaleDateString()
    };
    localStorage.setItem('jigsawWinHistory', JSON.stringify(winHistory));
    
    modal.style.display = 'flex';
}

// Close win modal
function closeWinModal() {
    const modal = document.getElementById('winModal');
    modal.style.display = 'none';
    updateWinHistory();
    shufflePuzzle(); // Start a new game
}

// Update win history display
function updateWinHistory() {
    const historyContent = document.getElementById('historyContent');
    
    if (winHistory) {
        historyContent.innerHTML = `
            <p class="win-record">${winHistory.puzzleType} - ${winHistory.difficulty}</p>
            <p>Moves: ${winHistory.moves}</p>
            <p>Time: ${winHistory.time}</p>
            <p>Date: ${winHistory.date}</p>
        `;
    } else {
        historyContent.innerHTML = '<p>No games completed yet</p>';
    }
}

// Internal shuffle function
function shufflePuzzleInternal() {
    // Perform valid moves to shuffle
    for (let i = 0; i < 1000; i++) {
        const validMoves = getValidMoves();
        const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
        [gameState.tiles[randomMove], gameState.tiles[gameState.emptyIndex]] = 
        [gameState.tiles[gameState.emptyIndex], gameState.tiles[randomMove]];
        gameState.emptyIndex = randomMove;
    }
}

// Shuffle puzzle (public function)
function shufflePuzzle() {
    // Start from solved state
    const size = gameState.size;
    gameState.tiles = Array.from({length: size * size - 1}, (_, i) => i);
    gameState.tiles.push(null);
    gameState.emptyIndex = size * size - 1;
    
    shufflePuzzleInternal();
    
    gameState.moves = 0;
    gameState.timer = 0;
    gameState.isPlaying = false;
    stopTimer();
    updateDisplay();
    renderPuzzle();
}

// Get valid moves
function getValidMoves() {
    const size = gameState.size;
    const moves = [];
    const emptyRow = Math.floor(gameState.emptyIndex / size);
    const emptyCol = gameState.emptyIndex % size;
    
    // Up, Down, Left, Right
    const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]];
    
    directions.forEach(([dr, dc]) => {
        const newRow = emptyRow + dr;
        const newCol = emptyCol + dc;
        
        if (newRow >= 0 && newRow < size && newCol >= 0 && newCol < size) {
            moves.push(newRow * size + newCol);
        }
    });
    
    return moves;
}

// Reset puzzle
function resetPuzzle() {
    stopTimer();
    const size = gameState.size;
    gameState.tiles = Array.from({length: size * size - 1}, (_, i) => i);
    gameState.tiles.push(null);
    gameState.emptyIndex = size * size - 1;
    gameState.moves = 0;
    gameState.timer = 0;
    gameState.isPlaying = false;
    updateDisplay();
    renderPuzzle();
}

// Change difficulty
function changeDifficulty() {
    const select = document.getElementById('difficulty');
    gameState.size = parseInt(select.value);
    resetPuzzle();
}

// Timer functions
function startTimer() {
    gameState.timerInterval = setInterval(() => {
        gameState.timer++;
        updateDisplay();
    }, 1000);
}

function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

// Update display
function updateDisplay() {
    document.getElementById('moves').textContent = gameState.moves;
    document.getElementById('timer').textContent = formatTime(gameState.timer);
}

// Theme toggle
function toggleTheme() {
    const body = document.body;
    const themeBtn = document.getElementById('themeBtn');
    
    if (body.classList.contains('light-theme')) {
        body.classList.remove('light-theme');
        themeBtn.textContent = '🌙';
    } else {
        body.classList.add('light-theme');
        themeBtn.textContent = '☀️';
    }
}

// Change puzzle type
function changePuzzleType() {
    const select = document.getElementById('puzzleType');
    const imageSelector = document.getElementById('imageSelector');
    
    gameState.puzzleType = select.value;
    
    if (select.value === 'image') {
        imageSelector.style.display = 'block';
    } else {
        imageSelector.style.display = 'none';
    }
    
    renderPuzzle();
}

// Change image
function changeImage() {
    const select = document.getElementById('imageChoice');
    const customUpload = document.getElementById('customUpload');
    
    gameState.selectedImage = select.value;
    
    if (select.value === 'custom') {
        customUpload.style.display = 'block';
    } else {
        customUpload.style.display = 'none';
    }
    
    renderPuzzle();
}

// Upload custom image
function uploadCustomImage() {
    const fileInput = document.getElementById('imageUpload');
    const file = fileInput.files[0];
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            images.custom = `url('${e.target.result}')`;
            gameState.selectedImage = 'custom';
            renderPuzzle();
        };
        reader.readAsDataURL(file);
    }
}

// Update preview
function updatePreview() {
    const preview = document.getElementById('preview-image');
    const size = gameState.size;
    
    if (gameState.puzzleType === 'numbers') {
        preview.classList.remove('image-mode');
        preview.style.backgroundImage = '';
        preview.innerHTML = '';
        
        // Create proper numbers preview grid
        const miniGrid = document.createElement('div');
        miniGrid.className = 'preview-numbers-grid';
        miniGrid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
        miniGrid.style.gridTemplateRows = `repeat(${size}, 1fr)`;
        
        // Add numbers 1 to size*size-1 in correct order
        for (let i = 0; i < size * size - 1; i++) {
            const miniPiece = document.createElement('div');
            miniPiece.className = 'preview-number-cell';
            miniPiece.textContent = i + 1;
            miniGrid.appendChild(miniPiece);
        }
        
        // Add empty slot at the end
        const emptySlot = document.createElement('div');
        emptySlot.className = 'preview-number-cell empty';
        miniGrid.appendChild(emptySlot);
        
        preview.appendChild(miniGrid);
    } else {
        preview.classList.add('image-mode');
        const imageUrl = images[gameState.selectedImage] || images.gradient;
        preview.style.background = imageUrl;
        preview.style.backgroundSize = 'cover';
        preview.innerHTML = '';
    }
}

// Update position guide
function updatePositionGuide() {
    const positionGrid = document.getElementById('positionGrid');
    const size = gameState.size;
    
    positionGrid.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    positionGrid.style.gridTemplateRows = `repeat(${size}, 1fr)`;
    positionGrid.innerHTML = '';
    
    for (let i = 0; i < size * size; i++) {
        const cell = document.createElement('div');
        if (i === size * size - 1) {
            cell.className = 'position-cell empty';
            cell.textContent = '';
        } else {
            cell.className = 'position-cell';
            cell.textContent = i + 1;
        }
        positionGrid.appendChild(cell);
    }
}

// Initialize game on load
document.addEventListener('DOMContentLoaded', initGame);