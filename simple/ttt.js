const board = [
    ['', '', ''],
    ['', '', ''],
    ['', '', '']
];

let currentPlayer = 'X'; // Player starts with 'X'
let gameActive = true;

const boardElement = document.getElementById('game-board');
const statusMessage = document.getElementById('status-message');
const resetButton = document.getElementById('reset-button');

// Create the grid buttons
function createBoard() {
    boardElement.innerHTML = '';
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            const button = document.createElement('button');
            button.setAttribute('data-row', row);
            button.setAttribute('data-col', col);
            button.classList.add('board-button');
            button.innerHTML = board[row][col];
            button.addEventListener('click', handlePlayerMove);
            boardElement.appendChild(button);
        }
    }
}

// Handle a player's move
function handlePlayerMove(event) {
    const row = event.target.getAttribute('data-row');
    const col = event.target.getAttribute('data-col');

    // If the spot is already taken, don't do anything
    if (board[row][col] !== '' || !gameActive) {
        return;
    }

    // Make the move
    board[row][col] = currentPlayer;
    event.target.innerHTML = currentPlayer;

    // Check if the game is won
    if (checkWinner(currentPlayer)) {
        gameActive = false;
        statusMessage.innerHTML = `${currentPlayer} wins!`;
        return;
    }

    // Check for a draw
    if (board.flat().every(cell => cell !== '')) {
        gameActive = false;
        statusMessage.innerHTML = "It's a draw!";
        return;
    }

    // Switch players
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';

    // If it's AI's turn, make the AI move
    if (currentPlayer === 'O' && gameActive) {
        aiMove();
    }
}

// Simple AI Move: Random choice
function aiMove() {
    let availableMoves = [];

    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            if (board[row][col] === '') {
                availableMoves.push([row, col]);
            }
        }
    }

    if (availableMoves.length > 0) {
        const [row, col] = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        board[row][col] = 'O';
        const button = boardElement.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        button.innerHTML = 'O';

        if (checkWinner('O')) {
            gameActive = false;
            statusMessage.innerHTML = "AI wins!";
            return;
        }

        currentPlayer = 'X'; // Switch back to human
    }
}

// Check if a player has won
function checkWinner(player) {
    // Check rows, columns, and diagonals
    for (let i = 0; i < 3; i++) {
        if (board[i].every(cell => cell === player)) return true; // Row
        if (board.every(row => row[i] === player)) return true; // Column
    }
    if (board[0][0] === player && board[1][1] === player && board[2][2] === player) return true; // Diagonal \
    if (board[0][2] === player && board[1][1] === player && board[2][0] === player) return true; // Diagonal /
    
    return false;
}

// Reset the game
function resetGame() {
    for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
            board[row][col] = '';
        }
    }

    currentPlayer = 'X';
    gameActive = true;
    statusMessage.innerHTML = '';
    createBoard();
}

// Set up the game
createBoard();
resetButton.addEventListener('click', resetGame);
