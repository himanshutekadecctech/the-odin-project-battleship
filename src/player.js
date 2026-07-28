import Gameboard from "./gameboard.js";

export default class Player {
  constructor(name, isComputer = false) {
    this.name = name;
    this.isComputer = isComputer;
    this.gameboard = new Gameboard();
  }

  // Picks from the squares that have not been attacked yet, so the
  // move is always legal and the same square is never shot twice.
  randomMove(enemyBoard) {
    const available = [];

    for (let row = 0; row < enemyBoard.size; row += 1) {
      for (let col = 0; col < enemyBoard.size; col += 1) {
        if (!enemyBoard.hasBeenAttacked([row, col])) available.push([row, col]);
      }
    }

    if (available.length === 0) return null;

    return available[Math.floor(Math.random() * available.length)];
  }
}
