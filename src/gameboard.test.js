import Gameboard, { SHIP_LENGTHS } from "./gameboard.js";

describe("Gameboard placement", () => {
  test("places a ship horizontally at the given coordinates", () => {
    const board = new Gameboard();
    expect(board.placeShip(3, [0, 0], "horizontal")).toBe(true);

    expect(board.shipAt([0, 0])).not.toBeNull();
    expect(board.shipAt([0, 1])).not.toBeNull();
    expect(board.shipAt([0, 2])).not.toBeNull();
    expect(board.shipAt([0, 3])).toBeNull();
  });

  test("places a ship vertically", () => {
    const board = new Gameboard();
    board.placeShip(2, [4, 4], "vertical");

    expect(board.shipAt([4, 4])).not.toBeNull();
    expect(board.shipAt([5, 4])).not.toBeNull();
    expect(board.shipAt([4, 5])).toBeNull();
  });

  test("refuses a ship that would hang off the board", () => {
    const board = new Gameboard();
    expect(board.placeShip(3, [0, 8], "horizontal")).toBe(false);
    expect(board.placeShip(3, [8, 0], "vertical")).toBe(false);
    expect(board.ships).toHaveLength(0);
  });

  test("refuses a ship that would overlap another", () => {
    const board = new Gameboard();
    board.placeShip(3, [0, 0], "horizontal");
    expect(board.placeShip(3, [0, 2], "horizontal")).toBe(false);
    expect(board.ships).toHaveLength(1);
  });

  test("placeShipsRandomly places every ship without overlapping", () => {
    const board = new Gameboard();
    board.placeShipsRandomly();

    expect(board.ships).toHaveLength(SHIP_LENGTHS.length);

    const occupied = board.ships.flatMap(({ coordinates }) =>
      coordinates.map(String)
    );
    expect(new Set(occupied).size).toBe(occupied.length);
  });
});

describe("Gameboard receiveAttack", () => {
  test("reports a hit and passes it to the ship", () => {
    const board = new Gameboard();
    board.placeShip(2, [0, 0], "horizontal");

    expect(board.receiveAttack([0, 0])).toBe("hit");
    expect(board.shipAt([0, 0]).hits).toBe(1);
  });

  test("reports a miss and records the coordinates", () => {
    const board = new Gameboard();
    board.placeShip(2, [0, 0], "horizontal");

    expect(board.receiveAttack([5, 5])).toBe("miss");
    expect(board.getMissedAttacks()).toEqual([[5, 5]]);
  });

  test("does not record a miss when a ship is hit", () => {
    const board = new Gameboard();
    board.placeShip(2, [0, 0], "horizontal");
    board.receiveAttack([0, 1]);

    expect(board.getMissedAttacks()).toHaveLength(0);
  });

  test("throws when the same coordinate is attacked twice", () => {
    const board = new Gameboard();
    board.receiveAttack([2, 2]);

    expect(() => board.receiveAttack([2, 2])).toThrow();
  });

  test("throws when the attack is off the board", () => {
    const board = new Gameboard();
    expect(() => board.receiveAttack([10, 0])).toThrow();
  });

  test("hasBeenAttacked tracks both hits and misses", () => {
    const board = new Gameboard();
    board.placeShip(1, [0, 0], "horizontal");
    board.receiveAttack([0, 0]);
    board.receiveAttack([9, 9]);

    expect(board.hasBeenAttacked([0, 0])).toBe(true);
    expect(board.hasBeenAttacked([9, 9])).toBe(true);
    expect(board.hasBeenAttacked([5, 5])).toBe(false);
  });
});

describe("Gameboard allShipsSunk", () => {
  test("is false while a ship is still afloat", () => {
    const board = new Gameboard();
    board.placeShip(2, [0, 0], "horizontal");
    board.receiveAttack([0, 0]);

    expect(board.allShipsSunk()).toBe(false);
  });

  test("is true once every ship is sunk", () => {
    const board = new Gameboard();
    board.placeShip(2, [0, 0], "horizontal");
    board.placeShip(1, [5, 5], "horizontal");

    board.receiveAttack([0, 0]);
    board.receiveAttack([0, 1]);
    board.receiveAttack([5, 5]);

    expect(board.allShipsSunk()).toBe(true);
  });

  test("is false on an empty board", () => {
    expect(new Gameboard().allShipsSunk()).toBe(false);
  });
});

describe("Gameboard cellState", () => {
  test("reports empty, ship, hit and miss", () => {
    const board = new Gameboard();
    board.placeShip(2, [0, 0], "horizontal");

    expect(board.cellState([9, 9])).toBe("empty");
    expect(board.cellState([0, 1])).toBe("ship");

    board.receiveAttack([0, 0]);
    board.receiveAttack([9, 9]);

    expect(board.cellState([0, 0])).toBe("hit");
    expect(board.cellState([9, 9])).toBe("miss");
  });
});
