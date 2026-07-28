import Ship from "./ship.js";

export const BOARD_SIZE = 10;
export const SHIP_LENGTHS = [5, 4, 3, 3, 2];

export default class Gameboard {
  constructor(size = BOARD_SIZE) {
    this.size = size;
    this.ships = []; // { ship, coordinates: [[row, col], ...] }
    this.missedAttacks = [];
    this.hitAttacks = [];
  }

  #inBounds([row, col]) {
    return row >= 0 && row < this.size && col >= 0 && col < this.size;
  }

  #coordinatesFor(length, [row, col], orientation) {
    const coordinates = [];

    for (let i = 0; i < length; i += 1) {
      coordinates.push(
        orientation === "horizontal" ? [row, col + i] : [row + i, col]
      );
    }

    return coordinates;
  }

  // ---------- Placing ships ----------

  canPlaceShip(length, start, orientation = "horizontal") {
    return this.#coordinatesFor(length, start, orientation).every(
      (coordinate) =>
        this.#inBounds(coordinate) && this.shipAt(coordinate) === null
    );
  }

  // Calls the Ship class itself, so the board owns its ships
  placeShip(length, start, orientation = "horizontal") {
    if (!this.canPlaceShip(length, start, orientation)) return false;

    this.ships.push({
      ship: new Ship(length),
      coordinates: this.#coordinatesFor(length, start, orientation),
    });

    return true;
  }

  placeShipsRandomly(lengths = SHIP_LENGTHS) {
    lengths.forEach((length) => {
      let placed = false;

      while (!placed) {
        const start = [
          Math.floor(Math.random() * this.size),
          Math.floor(Math.random() * this.size),
        ];
        const orientation = Math.random() < 0.5 ? "horizontal" : "vertical";
        placed = this.placeShip(length, start, orientation);
      }
    });
  }

  shipAt([row, col]) {
    const entry = this.ships.find(({ coordinates }) =>
      coordinates.some(([r, c]) => r === row && c === col)
    );

    return entry ? entry.ship : null;
  }

  // ---------- Attacks ----------

  hasBeenAttacked([row, col]) {
    return [...this.missedAttacks, ...this.hitAttacks].some(
      ([r, c]) => r === row && c === col
    );
  }

  receiveAttack(coordinate) {
    if (!this.#inBounds(coordinate)) {
      throw new Error("Attack is off the board");
    }

    if (this.hasBeenAttacked(coordinate)) {
      throw new Error("Coordinate has already been attacked");
    }

    const ship = this.shipAt(coordinate);

    if (ship !== null) {
      ship.hit();
      this.hitAttacks.push(coordinate);
      return "hit";
    }

    // Missed shots are recorded so they can be displayed
    this.missedAttacks.push(coordinate);
    return "miss";
  }

  getMissedAttacks() {
    return this.missedAttacks;
  }

  allShipsSunk() {
    return this.ships.length > 0 && this.ships.every(({ ship }) => ship.isSunk());
  }

  // What a single square should show. Used by the render module,
  // but it is board state rather than DOM work.
  cellState(coordinate) {
    const [row, col] = coordinate;

    if (this.hitAttacks.some(([r, c]) => r === row && c === col)) return "hit";
    if (this.missedAttacks.some(([r, c]) => r === row && c === col)) {
      return "miss";
    }
    if (this.shipAt(coordinate) !== null) return "ship";

    return "empty";
  }
}
