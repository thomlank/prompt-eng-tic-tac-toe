const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const playerSymbolSelect = document.getElementById("playerSymbol");
const difficultySelect = document.getElementById("difficulty");
const chatLog = document.getElementById("chatLog");

let board = Array(9).fill(null);
let player = "X";
let ai = "O";
let currentTurn = "X";
let gameOver = false;
let difficulty = "easy";

startBtn.addEventListener("click", startGame);
resetBtn.addEventListener("click", resetGame);

function startGame() {
  board = Array(9).fill(null);
  player = playerSymbolSelect.value;
  ai = player === "X" ? "O" : "X";
  currentTurn = "X";
  difficulty = difficultySelect.value;
  gameOver = false;
  chatLog.innerHTML = "";

  addChatMessage("ai", `Hello! I'm playing as ${ai}. Difficulty is ${difficulty}.`);
  if (player === "O") addChatMessage("ai", "Since X always goes first, I'll begin!");

  boardEl.classList.remove("hidden");
  resetBtn.classList.add("hidden");
  statusEl.textContent = `You are ${player}. ${currentTurn === player ? "Your turn!" : "AI thinking..."}`;

  renderBoard();

  if (currentTurn !== player) aiMove();
}

function renderBoard() {
  boardEl.innerHTML = "";
  board.forEach((cell, idx) => {
    const cellEl = document.createElement("div");
    cellEl.classList.add("cell");
    cellEl.textContent = cell || "";
    cellEl.addEventListener("click", () => handleMove(idx));
    boardEl.appendChild(cellEl);
  });
}

function handleMove(index) {
  if (gameOver || board[index] || currentTurn !== player) return;
  board[index] = player;
  addChatMessage("player", `I chose position ${index}.`);
  currentTurn = ai;
  renderBoard();
  checkGameState();

  if (!gameOver) setTimeout(aiMove, 600);
}

async function aiMove() {
  if (gameOver) return;
  statusEl.textContent = "💭 AI thinking...";

  try {
    const response = await fetch("http://localhost:5000/ai_move", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        board,
        ai,
        player,
        difficulty
      })
    });

    const data = await response.json();
    let move = data.move;
    let reason = data.reason;

    if (move == null || board[move]) {
      move = randomMove();
      reason = "I wasn’t sure, so I picked randomly.";
    }

    board[move] = ai;
    renderBoard();
    addChatMessage("ai", `I placed my ${ai} in position ${move}. ${reason}`);

    currentTurn = player;
    checkGameState();

    if (!gameOver) statusEl.textContent = "Your turn!";
  } catch (err) {
    console.error("AI move error:", err);
    statusEl.textContent = "AI move failed.";
    addChatMessage("ai", "Oops, something went wrong while thinking!");
  }
}

function randomMove() {
  const available = board.map((v, i) => (v ? null : i)).filter(v => v !== null);
  return available[Math.floor(Math.random() * available.length)];
}

function checkWinner() {
  const wins = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  for (let [a,b,c] of wins) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  if (board.every(Boolean)) return "tie";
  return null;
}

function checkGameState() {
  const winner = checkWinner();
  if (winner) {
    gameOver = true;
    resetBtn.classList.remove("hidden");
    if (winner === "tie") {
      statusEl.textContent = "It's a tie!";
      addChatMessage("ai", "It’s a draw! Well played!");
    } else if (winner === player) {
      statusEl.textContent = "🎉 You win!";
      addChatMessage("ai", "Congrats, you won! That was a good game.");
    } else {
      statusEl.textContent = "💻 AI wins!";
      addChatMessage("ai", "I won this round! Want to try again?");
    }
  }
}

function addChatMessage(sender, text) {
  const msg = document.createElement("div");
  msg.classList.add("chat-msg", sender);
  msg.textContent = text;
  chatLog.appendChild(msg);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function resetGame() {
  boardEl.classList.add("hidden");
  resetBtn.classList.add("hidden");
  statusEl.textContent = "";
  chatLog.innerHTML = "";
}
