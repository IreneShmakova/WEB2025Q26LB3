class Game2048 {
    constructor() {
        this.size = 4;
        this.grid = [];
        this.score = 0;
        this.history = [];
        this.leaderboard = this.loadLeaderboard();
        
        this.init();
        this.setupEventListeners();
        this.loadGame();
        window.addEventListener('load', () => {
            this.syncTileHeights();
        });
    }

    init() {
        // Создание сетки
        const gridContainer = document.getElementById('grid-container');
        for (let i = 0; i < this.size * this.size; i++) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            gridContainer.appendChild(cell);
        }

        // Начальное состояние
        this.resetGame();
    }

    resetGame() {
        this.grid = Array(this.size).fill().map(() => Array(this.size).fill(0));
        this.score = 0;
        this.history = [];
        this.addNewTile();
        this.addNewTile();
        this.updateDisplay();
        this.updateUndoButton();
    }

    addNewTile() {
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
            const value = Math.random() < 0.9 ? 2 : 4;
            this.grid[randomCell.x][randomCell.y] = value;
            this.animateTile(randomCell.x, randomCell.y, 'appear');
        }
    }

    move(direction) {
        // Сохраняем текущее состояние в историю
        this.saveState();

        let moved = false;
        const oldGrid = JSON.parse(JSON.stringify(this.grid));
        const scoreBefore = this.score;

        switch(direction) {
            case 'left':
                moved = this.moveLeft();
                break;
            case 'right':
                moved = this.moveRight();
                break;
            case 'up':
                moved = this.moveUp();
                break;
            case 'down':
                moved = this.moveDown();
                break;
        }

        if (moved) {
            this.addNewTile();
            this.updateDisplay();
            this.saveGame();
            this.updateUndoButton();

            if (this.isGameOver()) {
                this.showGameOverModal();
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
                    moved = true;
                }
            }
            const newRow = row.concat(Array(this.size - row.length).fill(0));
            if (JSON.stringify(this.grid[i]) !== JSON.stringify(newRow)) {
                moved = true;
            }
            this.grid[i] = newRow;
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
                    moved = true;
                }
            }
            const newRow = Array(this.size - row.length).fill(0).concat(row);
            if (JSON.stringify(this.grid[i]) !== JSON.stringify(newRow)) {
                moved = true;
            }
            this.grid[i] = newRow;
        }
        return moved;
    }

    moveUp() {
        this.transpose();
        const moved = this.moveLeft();
        this.transpose();
        return moved;
    }

    moveDown() {
        this.transpose();
        const moved = this.moveRight();
        this.transpose();
        return moved;
    }

    transpose() {
        this.grid = this.grid[0].map((_, i) => this.grid.map(row => row[i]));
    }

    animateTile(x, y, type) {
        // Здесь можно добавить анимацию через CSS классы
        // В реальной игре анимация будет обрабатываться через CSS
    }

    isGameOver() {
        // Проверка на пустые клетки
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] === 0) return false;
            }
        }

        // Проверка на возможность слияния по горизонтали
        for (let i = 0; i < this.size; i++) {
            for (let j = 0; j < this.size - 1; j++) {
                if (this.grid[i][j] === this.grid[i][j + 1]) return false;
            }
        }

        // Проверка на возможность слияния по вертикали
        for (let i = 0; i < this.size - 1; i++) {
            for (let j = 0; j < this.size; j++) {
                if (this.grid[i][j] === this.grid[i + 1][j]) return false;
            }
        }

        return true;
    }

    saveState() {
        this.history.push({
            grid: JSON.parse(JSON.stringify(this.grid)),
            score: this.score
        });
        
        // Ограничиваем историю 10 ходами
        if (this.history.length > 10) {
            this.history.shift();
        }
    }

    undo() {
        if (this.history.length > 0 && !this.isGameOver()) {
            const lastState = this.history.pop();
            this.grid = lastState.grid;
            this.score = lastState.score;
            this.updateDisplay();
            this.saveGame();
            this.updateUndoButton();
        }
    }

    updateUndoButton() {
        const undoBtn = document.getElementById('undoBtn');
        undoBtn.disabled = this.history.length === 0 || this.isGameOver();
    }

    syncTileHeights() {
    const gridCells = document.querySelectorAll('.grid-cell');
    const tiles = document.querySelectorAll('.tile');
    
        if (gridCells.length > 0) {
            // Получаем высоту первой ячейки (они все одинаковые)
            const cellHeight = gridCells[0].offsetHeight;
            const cellWidth = gridCells[0].offsetWidth;
        
            // Применяем ко всем плиткам
            tiles.forEach(tile => {
                tile.style.height = cellHeight + 'px';
                tile.style.width = cellWidth + 'px';
            });
        }
    }

    updateDisplay() {
        const tileContainer = document.getElementById('tile-container');
        tileContainer.innerHTML = '';

        // Получаем размеры ячейки
        const gridCells = document.querySelectorAll('.grid-cell');
        if (gridCells.length > 0) {
            const cellWidth = gridCells[0].offsetWidth;
            const cellHeight = gridCells[0].offsetHeight;
            const gap = 15; // Должен совпадать с CSS
        
            for (let i = 0; i < this.size; i++) {
                for (let j = 0; j < this.size; j++) {
                    if (this.grid[i][j] !== 0) {
                        const tile = document.createElement('div');
                        tile.className = 'tile';
                        tile.setAttribute('data-value', this.grid[i][j]);
                        tile.textContent = this.grid[i][j];
                    
                        // Рассчитываем позицию вручную
                        tile.style.position = 'absolute';
                        tile.style.width = cellWidth + 'px';
                        tile.style.height = cellHeight + 'px';
                        tile.style.left = (j * (cellWidth + gap)) + 'px';
                        tile.style.top = (i * (cellHeight + gap)) + 'px';
                    
                        tileContainer.appendChild(tile);
                    }
                }
            }
        }

        document.getElementById('score').textContent = this.score;
    }   

    saveGame() {
        const gameState = {
            grid: this.grid,
            score: this.score,
            history: this.history
        };
        localStorage.setItem('game2048', JSON.stringify(gameState));
    }

    loadGame() {
        const savedState = localStorage.getItem('game2048');
        if (savedState) {
            const gameState = JSON.parse(savedState);
            this.grid = gameState.grid;
            this.score = gameState.score;
            this.history = gameState.history || [];
            this.updateDisplay();
            this.updateUndoButton();
        }
    }

    saveScore(playerName) {
        const record = {
            name: playerName,
            score: this.score,
            date: new Date().toLocaleDateString()
        };

        this.leaderboard.push(record);
        this.leaderboard.sort((a, b) => b.score - a.score);
        this.leaderboard = this.leaderboard.slice(0, 10);
        
        localStorage.setItem('leaderboard', JSON.stringify(this.leaderboard));
    }

    loadLeaderboard() {
        const saved = localStorage.getItem('leaderboard');
        return saved ? JSON.parse(saved) : [];
    }

    showLeaderboard() {
        const tbody = document.getElementById('leaderboardBody');
        tbody.innerHTML = '';

        this.leaderboard.forEach(record => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${record.name}</td>
                <td>${record.score}</td>
                <td>${record.date}</td>
            `;
            tbody.appendChild(row);
        });

        document.getElementById('leaderboardModal').style.display = 'flex';
    }

    showGameOverModal() {
        const modal = document.getElementById('gameOverModal');
        const saveSection = document.getElementById('saveScoreSection');
        const savedSection = document.getElementById('scoreSavedSection');
        
        saveSection.classList.remove('hidden');
        savedSection.classList.add('hidden');
        document.getElementById('playerName').value = '';
        modal.style.display = 'flex';
    }

    setupEventListeners() {
        // Кнопки управления
        document.getElementById('newGameBtn').addEventListener('click', () => {
            this.resetGame();
        });

        document.getElementById('undoBtn').addEventListener('click', () => {
            this.undo();
        });

        document.getElementById('leaderboardBtn').addEventListener('click', () => {
            this.showLeaderboard();
        });

        // Мобильные кнопки
        document.getElementById('moveUp').addEventListener('click', () => this.move('up'));
        document.getElementById('moveDown').addEventListener('click', () => this.move('down'));
        document.getElementById('moveLeft').addEventListener('click', () => this.move('left'));
        document.getElementById('moveRight').addEventListener('click', () => this.move('right'));

        // Клавиатура
        document.addEventListener('keydown', (e) => {
            if (this.isGameOver()) return;
            
            switch(e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.move('left');
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.move('right');
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.move('up');
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.move('down');
                    break;
            }
        });

        // Обработка свайпов для мобильных
        let touchStartX = 0;
        let touchStartY = 0;
        
        document.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            touchStartY = e.touches[0].clientY;
        });

        document.addEventListener('touchend', (e) => {
            if (this.isGameOver()) return;
            
            const touchEndX = e.changedTouches[0].clientX;
            const touchEndY = e.changedTouches[0].clientY;
            
            const dx = touchEndX - touchStartX;
            const dy = touchEndY - touchStartY;
            
            if (Math.abs(dx) > Math.abs(dy)) {
                if (dx > 50) this.move('right');
                else if (dx < -50) this.move('left');
            } else {
                if (dy > 50) this.move('down');
                else if (dy < -50) this.move('up');
            }
        });

        // Модальные окна
        document.getElementById('saveScoreBtn').addEventListener('click', () => {
            const playerName = document.getElementById('playerName').value.trim();
            if (playerName) {
                this.saveScore(playerName);
                
                document.getElementById('saveScoreSection').classList.add('hidden');
                document.getElementById('scoreSavedSection').classList.remove('hidden');
            }
        });

        document.getElementById('playAgainBtn').addEventListener('click', () => {
            document.getElementById('gameOverModal').style.display = 'none';
            this.resetGame();
        });

        document.getElementById('closeLeaderboardBtn').addEventListener('click', () => {
            document.getElementById('leaderboardModal').style.display = 'none';
        });

        // Закрытие модальных окон при клике вне их
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });
    }
}

// Запуск игры после загрузки страницы
document.addEventListener('DOMContentLoaded', () => {
    new Game2048();
});
