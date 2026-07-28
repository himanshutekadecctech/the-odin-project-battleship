import Player from "./player.js";
import Gameboard from "./gameboard.js";

// Turn management and win conditions live here, not in the DOM module.
export default class Game {
  constructor() {
    this.human = new Player("You");
    this.computer = new Player("Computer", true);
    this.started = false;
    this.over = false;
    this.winner = null;
    this.message = "Place your ships to begin.";
  }

  randomizeHumanShips() {
    if (this.started) return;
    this.human.gameboard = new Gameboard();
    this.human.gameboard.placeShipsRandomly();
  }

  start() {
    if (this.human.gameboard.ships.length === 0) {
      this.human.gameboard.placeShipsRandomly();
    }

    this.computer.gameboard = new Gameboard();
    this.computer.gameboard.placeShipsRandomly();

    this.started = true;
    this.over = false;
    this.winner = null;
    this.message = "Your turn. Click a square on the enemy board.";
  }

  // Returns true if the attack was accepted
  playerAttack(coordinate) {
    if (!this.started || this.over) return false;
    if (this.computer.gameboard.hasBeenAttacked(coordinate)) return false;

    const result = this.computer.gameboard.receiveAttack(coordinate);

    if (this.#checkForWin()) return true;

    const reply = this.#computerTurn();
    this.message = `You ${result}. Computer ${reply}.`;

    this.#checkForWin();
    return true;
  }

  #computerTurn() {
    const coordinate = this.computer.randomMove(this.human.gameboard);
    if (coordinate === null) return "had nowhere to shoot";

    return this.human.gameboard.receiveAttack(coordinate);
  }

  #checkForWin() {
    if (this.computer.gameboard.allShipsSunk()) {
      this.over = true;
      this.winner = this.human;
      this.message = "All enemy ships sunk. You win!";
      return true;
    }

    if (this.human.gameboard.allShipsSunk()) {
      this.over = true;
      this.winner = this.computer;
      this.message = "All your ships are sunk. The computer wins.";
      return true;
    }

    return false;
  }

  isOver() {
    return this.over;
  }
}
