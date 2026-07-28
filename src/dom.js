// The only module that touches the DOM. It reads state from the game
// and calls game methods; it contains no game rules of its own.
export default function createDomController(game) {
  const playerBoardDiv = document.querySelector("#player-board");
  const enemyBoardDiv = document.querySelector("#enemy-board");
  const messageP = document.querySelector("#message");
  const startBtn = document.querySelector("#start-btn");
  const randomizeBtn = document.querySelector("#randomize-btn");

  // hideShips is true for the enemy board so its ships stay secret
  function renderBoard(container, board, { hideShips, clickable }) {
    container.textContent = "";

    for (let row = 0; row < board.size; row += 1) {
      for (let col = 0; col < board.size; col += 1) {
        const cell = document.createElement("button");
        cell.type = "button";
        cell.classList.add("cell");
        cell.dataset.row = row;
        cell.dataset.col = col;

        const state = board.cellState([row, col]);

        if (state === "hit") {
          cell.classList.add("hit");
        } else if (state === "miss") {
          cell.classList.add("miss");
        } else if (state === "ship" && !hideShips) {
          cell.classList.add("ship");
        }

        const alreadyShot = state === "hit" || state === "miss";
        cell.disabled = !clickable || alreadyShot || game.isOver();

        container.appendChild(cell);
      }
    }
  }

  function render() {
    renderBoard(playerBoardDiv, game.human.gameboard, {
      hideShips: false,
      clickable: false,
    });

    renderBoard(enemyBoardDiv, game.computer.gameboard, {
      hideShips: true,
      clickable: game.started,
    });

    messageP.textContent = game.message;
    randomizeBtn.disabled = game.started;
  }

  enemyBoardDiv.addEventListener("click", (event) => {
    const { row, col } = event.target.dataset;
    if (row === undefined) return;

    game.playerAttack([Number(row), Number(col)]);
    render();
  });

  startBtn.addEventListener("click", () => {
    game.start();
    render();
  });

  randomizeBtn.addEventListener("click", () => {
    game.randomizeHumanShips();
    render();
  });

  return { render };
}
