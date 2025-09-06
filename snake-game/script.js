        const canvas = document.getElementById('gameCanvas');
        const ctx = canvas.getContext('2d');
        const scoreElement = document.getElementById('score');
        const highScoreElement = document.getElementById('highScore');
        const gameOverElement = document.getElementById('gameOver');
        const finalScoreElement = document.getElementById('finalScore');
        const finalStageElement = document.getElementById('finalStage');
        const themeBtn = document.getElementById('themeBtn');
        const stageInfoElement = document.getElementById('stageInfo');

        const gridSize = 20;
        const tileCount = canvas.width / gridSize;

        // Game state
        let snake = [{x: 10, y: 10}];
        let food = {};
        let dx = 0;
        let dy = 0;
        let score = 0;
        let stage = 1;
        let gameSpeed = 200;
        let difficulty = 'easy';
        let soundEnabled = true;
        let gameRunning = false;
        let gamePaused = false;
        let gameInterval;
        let isDarkTheme = localStorage.getItem('snakeTheme') !== 'light';

        // Load saved data
        let gameData = JSON.parse(localStorage.getItem('snakeGameData')) || {
            highScore: 0,
            bestStage: 1,
            totalGames: 0,
            totalScore: 0
        };

        // Stages configuration with obstacles
        const stages = [
            { name: 'Forest', color: '#228B22', target: 50, obstacles: [] },
            { name: 'Desert', color: '#DAA520', target: 120, obstacles: [
                {x: 5, y: 5}, {x: 6, y: 5}, {x: 14, y: 14}, {x: 15, y: 14}
            ]},
            { name: 'Ocean', color: '#4682B4', target: 200, obstacles: [
                {x: 3, y: 8}, {x: 4, y: 8}, {x: 5, y: 8}, {x: 15, y: 10}, {x: 16, y: 10}, {x: 17, y: 10}
            ]},
            { name: 'Mountain', color: '#696969', target: 300, obstacles: [
                {x: 8, y: 3}, {x: 9, y: 3}, {x: 10, y: 3}, {x: 11, y: 3},
                {x: 8, y: 16}, {x: 9, y: 16}, {x: 10, y: 16}, {x: 11, y: 16}
            ]},
            { name: 'Volcano', color: '#FF4500', target: 420, obstacles: [
                {x: 9, y: 9}, {x: 10, y: 9}, {x: 9, y: 10}, {x: 10, y: 10},
                {x: 2, y: 2}, {x: 17, y: 2}, {x: 2, y: 17}, {x: 17, y: 17}
            ]},
            { name: 'Space', color: '#4B0082', target: 550, obstacles: [
                {x: 0, y: 9}, {x: 1, y: 9}, {x: 18, y: 9}, {x: 19, y: 9},
                {x: 9, y: 0}, {x: 9, y: 1}, {x: 9, y: 18}, {x: 9, y: 19}
            ]},
            { name: 'Crystal Cave', color: '#00CED1', target: 700, obstacles: [
                {x: 4, y: 4}, {x: 5, y: 4}, {x: 4, y: 5}, {x: 14, y: 4}, {x: 15, y: 4}, {x: 15, y: 5},
                {x: 4, y: 14}, {x: 5, y: 14}, {x: 4, y: 15}, {x: 14, y: 14}, {x: 15, y: 14}, {x: 15, y: 15}
            ]},
            { name: 'Shadow Realm', color: '#8B008B', target: 900, obstacles: [
                {x: 6, y: 6}, {x: 7, y: 6}, {x: 8, y: 6}, {x: 12, y: 6}, {x: 13, y: 6}, {x: 14, y: 6},
                {x: 6, y: 13}, {x: 7, y: 13}, {x: 8, y: 13}, {x: 12, y: 13}, {x: 13, y: 13}, {x: 14, y: 13}
            ]}
        ];

        let obstacles = [];
        let wrapMode = false;

        // Sound effects
        function playTone(frequency, duration) {
            if (!soundEnabled) return;
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                oscillator.frequency.value = frequency;
                oscillator.type = 'square';
                gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + duration / 1000);
            } catch (e) {
                console.log('Audio not supported');
            }
        }

        const sounds = {
            eat: () => playTone(800, 100),
            stageUp: () => { playTone(600, 100); setTimeout(() => playTone(800, 100), 100); },
            gameOver: () => playTone(200, 500)
        };

        function initTheme() {
            if (isDarkTheme) {
                document.documentElement.removeAttribute('data-theme');
                themeBtn.textContent = '🌙';
            } else {
                document.documentElement.setAttribute('data-theme', 'light');
                themeBtn.textContent = '☀️';
            }
        }

        function toggleTheme() {
            isDarkTheme = !isDarkTheme;
            localStorage.setItem('snakeTheme', isDarkTheme ? 'dark' : 'light');
            initTheme();
        }

        function setDifficulty(level) {
            difficulty = level;
            document.querySelectorAll('.setting-group .setting-btn').forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
            
            const speeds = { easy: 200, normal: 150, hard: 100 };
            gameSpeed = speeds[level];
            document.getElementById('speed').textContent = level.charAt(0).toUpperCase() + level.slice(1);
        }

        function toggleSound() {
            soundEnabled = !soundEnabled;
            const btn = document.getElementById('soundBtn');
            btn.textContent = soundEnabled ? 'ON' : 'OFF';
            btn.classList.toggle('active', soundEnabled);
        }

        function updateStage() {
            const currentStage = stages[stage - 1];
            if (score >= currentStage.target && stage < stages.length) {
                stage++;
                sounds.stageUp();
                updateStageDisplay();
                generateObstacles();
                
                // Enable wrap mode from stage 2 onwards
                wrapMode = stage >= 2;
            }
        }

        function generateObstacles() {
            const currentStage = stages[stage - 1];
            obstacles = [...currentStage.obstacles];
        }

        function updateStageDisplay() {
            const currentStage = stages[stage - 1];
            stageInfoElement.textContent = `Stage ${stage}: ${currentStage.name}`;
            stageInfoElement.style.background = currentStage.color;
        }

        function saveGameData() {
            gameData.totalGames++;
            gameData.totalScore += score;
            if (score > gameData.highScore) {
                gameData.highScore = score;
            }
            if (stage > gameData.bestStage) {
                gameData.bestStage = stage;
            }
            localStorage.setItem('snakeGameData', JSON.stringify(gameData));
        }

        function randomFood() {
            do {
                food = {
                    x: Math.floor(Math.random() * tileCount),
                    y: Math.floor(Math.random() * tileCount)
                };
            } while (snake.some(segment => segment.x === food.x && segment.y === food.y) ||
                     obstacles.some(obstacle => obstacle.x === food.x && obstacle.y === food.y));
        }

        function drawGame() {
            // Clear canvas
            ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--canvas-bg');
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Draw stage background pattern
            const currentStage = stages[stage - 1];
            ctx.fillStyle = currentStage.color + '20';
            for (let i = 0; i < 5; i++) {
                ctx.fillRect(i * 80, i * 80, 40, 40);
            }

            // Draw wrap mode indicators
            if (wrapMode) {
                ctx.fillStyle = '#00ff0040';
                ctx.fillRect(0, 0, canvas.width, 5);
                ctx.fillRect(0, canvas.height - 5, canvas.width, 5);
                ctx.fillRect(0, 0, 5, canvas.height);
                ctx.fillRect(canvas.width - 5, 0, 5, canvas.height);
            }

            // Draw obstacles
            ctx.fillStyle = currentStage.color;
            obstacles.forEach(obstacle => {
                ctx.fillRect(obstacle.x * gridSize + 2, obstacle.y * gridSize + 2, gridSize - 4, gridSize - 4);
                // Add obstacle border
                ctx.strokeStyle = '#000';
                ctx.lineWidth = 2;
                ctx.strokeRect(obstacle.x * gridSize + 2, obstacle.y * gridSize + 2, gridSize - 4, gridSize - 4);
            });

            // Draw snake
            snake.forEach((segment, index) => {
                if (index === 0) {
                    ctx.fillStyle = '#8b0000'; // Head
                } else {
                    ctx.fillStyle = '#dc143c'; // Body
                }
                ctx.fillRect(segment.x * gridSize + 1, segment.y * gridSize + 1, gridSize - 2, gridSize - 2);
            });

            // Draw food with pulsing effect
            const pulse = Math.sin(Date.now() * 0.01) * 0.3 + 0.7;
            ctx.fillStyle = `rgba(255, 68, 68, ${pulse})`;
            ctx.fillRect(food.x * gridSize + 1, food.y * gridSize + 1, gridSize - 2, gridSize - 2);
        }

        function moveSnake() {
            if (!gameRunning || gamePaused || dx === 0 && dy === 0) return;

            let head = {x: snake[0].x + dx, y: snake[0].y + dy};

            // Nokia-style wrap around (from stage 2 onwards)
            if (wrapMode) {
                if (head.x < 0) head.x = tileCount - 1;
                else if (head.x >= tileCount) head.x = 0;
                if (head.y < 0) head.y = tileCount - 1;
                else if (head.y >= tileCount) head.y = 0;
            } else {
                // Check wall collision (stage 1 only)
                if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
                    gameOver();
                    return;
                }
            }

            // Check obstacle collision
            if (obstacles.some(obstacle => obstacle.x === head.x && obstacle.y === head.y)) {
                gameOver();
                return;
            }

            // Check self collision
            if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
                gameOver();
                return;
            }

            snake.unshift(head);

            // Check food collision
            if (head.x === food.x && head.y === food.y) {
                score += 10;
                scoreElement.textContent = score;
                sounds.eat();
                randomFood();
                updateStage();
            } else {
                snake.pop();
            }

            document.getElementById('length').textContent = snake.length;
        }

        function gameOver() {
            gameRunning = false;
            clearInterval(gameInterval);
            sounds.gameOver();
            
            saveGameData();
            
            highScoreElement.textContent = gameData.highScore;
            finalScoreElement.textContent = score;
            finalStageElement.textContent = stage;
            gameOverElement.style.display = 'block';
        }

        function startGame() {
            snake = [{x: 10, y: 10}];
            dx = 0;
            dy = 0;
            score = 0;
            stage = 1;
            obstacles = [];
            wrapMode = false;
            
            scoreElement.textContent = score;
            document.getElementById('length').textContent = 1;
            updateStageDisplay();
            generateObstacles();
            
            gameRunning = true;
            gamePaused = false;
            gameOverElement.style.display = 'none';
            
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, gameSpeed);
            
            randomFood();
        }

        function restartGame() {
            startGame();
        }

        function changeDirection(direction) {
            if (!gameRunning) return;

            switch(direction) {
                case 'up':
                    if (dy !== 1) { dx = 0; dy = -1; }
                    break;
                case 'down':
                    if (dy !== -1) { dx = 0; dy = 1; }
                    break;
                case 'left':
                    if (dx !== 1) { dx = -1; dy = 0; }
                    break;
                case 'right':
                    if (dx !== -1) { dx = 1; dy = 0; }
                    break;
            }
        }

        function togglePause() {
            if (gameRunning) {
                gamePaused = !gamePaused;
            }
        }

        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    changeDirection('up');
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    changeDirection('down');
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    changeDirection('left');
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    changeDirection('right');
                    break;
                case ' ':
                    e.preventDefault();
                    togglePause();
                    break;
            }
        });

        // Touch controls
        let touchStartX = 0;
        let touchStartY = 0;

        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });

        canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (!gameRunning) return;

            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            const deltaX = touchEndX - touchStartX;
            const deltaY = touchEndY - touchStartY;

            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                if (deltaX > 30) changeDirection('right');
                else if (deltaX < -30) changeDirection('left');
            } else {
                if (deltaY > 30) changeDirection('down');
                else if (deltaY < -30) changeDirection('up');
            }
        });

        function gameLoop() {
            moveSnake();
            drawGame();
        }

        // Initialize
        highScoreElement.textContent = gameData.highScore;
        initTheme();
        updateStageDisplay();
        randomFood();
        drawGame();