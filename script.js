const board = document.getElementById('game-board');
const scoreDisplay = document.getElementById("score");
const highScoreDisplay = document.getElementById("high-score");
const restartButton = document.getElementById("restart-button");
const gameOverOverlay = document.getElementById("game-over");
const gameWinOverlay = document.getElementById("game-win");
const finalScore = document.getElementById("final-score");

let score = 0;
let highScore = localStorage.getItem("highScore") || 0;
let tiles = [];
let gameWon = false;

highScoreDisplay.textContent = highScore;

function initializeGame() {
    score = 0;
    tiles = [];
    gameWon = false;
    board.innerHTML = '';
    gameOverOverlay.classList.add("hidden");
    gameWinOverlay.classList.add("hidden");
    for (let i = 0; i < 16; i++) {
        let tile = document.createElement("div");
        tile.classList.add('tile');
        tile.dataset.value = 0;
        tiles.push(tile);
        board.appendChild(tile);
    }
    addRandomTile();
    addRandomTile();
    updateBoard();
}

function addRandomTile() {
    const emptyTiles = tiles.filter(tile => tile.dataset.value == 0);
    if (emptyTiles.length === 0) return;
    const randomTile = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
    randomTile.dataset.value = Math.random() < 0.9 ? 2 : 4;
    randomTile.classList.add("new");
    setTimeout(() => randomTile.classList.remove("new"), 300);
}

function updateBoard() {
    tiles.forEach(tile => {
        const value = parseInt(tile.dataset.value);
        tile.textContent = value > 0 ? value : '';
        tile.className = 'tile';
        if (value > 0) tile.classList.add(`tile-${value}`);
    });
    scoreDisplay.textContent = score;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem("highScore", highScore);
        highScoreDisplay.textContent = highScore;
    }
    if (!gameWon && tiles.some(tile => parseInt(tile.dataset.value) === 2048)) {
        gameWon = true;
        gameWinOverlay.classList.remove("hidden");
    }
    if (isGameOver()) {
        finalScore.textContent = score;
        gameOverOverlay.classList.remove("hidden");
    }
}

function move(direction) {
    let moved = false;
    for (let i = 0; i < 4; i++) {
        let line = [];
        for (let j = 0; j < 4; j++) {
            const index = direction === "up" || direction === "down" ? i + j * 4 : j + i * 4;
            const value = parseInt(tiles[index].dataset.value);
            if (value !== 0) line.push(value);
        }
        if (direction === "right" || direction === "down") line.reverse();
        let mergedLine = mergeLine(line);
        if (direction === "right" || direction === "down") mergedLine.reverse();
        for (let j = 0; j < 4; j++) {
            const index = direction === "up" || direction === "down" ? i + j * 4 : j + i * 4;
            const newValue = mergedLine[j] || 0;
            if (tiles[index].dataset.value != newValue) {
                tiles[index].dataset.value = newValue;
                moved = true;
            }
        }
    }
    if (moved) {
        addRandomTile();
        updateBoard();
    }
}

function mergeLine(line) {
    for (let i = 0; i < line.length - 1; i++) {
        if (line[i] === line[i + 1]) {
            line[i] *= 2;
            score += line[i];
            line.splice(i + 1, 1);
        }
    }
    while (line.length < 4) line.push(0);
    return line;
}

function isGameOver() {
    if (tiles.some(tile => tile.dataset.value == 0)) return false;
    for (let i = 0; i < 16; i++) {
        const value = parseInt(tiles[i].dataset.value);
        const neighbors = [i - 1, i + 1, i - 4, i + 4];
        for (let n of neighbors) {
            if (tiles[n] && parseInt(tiles[n].dataset.value) === value) return false;
        }
    }
    return true;
}

function continueGame() {
    gameWinOverlay.classList.add("hidden");
}

document.addEventListener("keydown", (e) => {
    switch (e.key) {
        case "ArrowUp": move("up"); break;
        case "ArrowDown": move("down"); break;
        case "ArrowLeft": move("left"); break;
        case "ArrowRight": move("right"); break;
    }
});

let touchStartX = 0, touchStartY = 0;
document.addEventListener("touchstart", e => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
});
document.addEventListener("touchend", e => {
    let deltaX = e.changedTouches[0].screenX - touchStartX;
    let deltaY = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (deltaX > 30) move("right");
        else if (deltaX < -30) move("left");
    } else {
        if (deltaY > 30) move("down");
        else if (deltaY < -30) move("up");
    }
});

restartButton.addEventListener("click", initializeGame);
initializeGame();