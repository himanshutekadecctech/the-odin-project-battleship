import Game from "./game.js";
import Gameboard from "./gameboard.js";

// Finds a square with no ship on it, so a test attack is a guaranteed miss
function findWater(board) {
  for (let row = 0; row < board.size; row += 1) {
    for (let col = 0; col < board.size; col += 1) {
      const coordinate = [row, col];
      if (board.shipAt(coordinate) === null && !board.hasBeenAttacked(coordinate)) {
        return coordinate;
      }
    }
  }
  return null;
}

describe("Game setup", () => {
  test("starts with two players and is not over", () => {
    const game = new Game();
    expect(game.human.isComputer).toBe(false);
    expect(game.computer.isComputer).toBe(true);
    expect(game.isOver()).toBe(false);
  });

  test("start() gives both players a full fleet", () => {
    const game = new Game();
    game.start();

    expect(game.human.gameboard.ships).toHaveLength(5);
    expect(game.computer.gameboard.ships).toHaveLength(5);
    expect(game.started).toBe(true);
  });

  test("randomizeHumanShips replaces the layout instead of adding to it", () => {
    const game = new Game();
    game.randomizeHumanShips();
    game.randomizeHumanShips();

    expect(game.human.gameboard.ships).toHaveLength(5);
  });
});

describe("Game turns", () => {
  test("ignores attacks before the game starts", () => {
    const game = new Game();
    expect(game.playerAttack([0, 0])).toBe(false);
  });

  test("an attack registers on the enemy board", () => {
    const game = new Game();
    game.start();

    expect(game.playerAttack([0, 0])).toBe(true);
    expect(game.computer.gameboard.hasBeenAttacked([0, 0])).toBe(true);
  });

  test("the computer replies on its turn", () => {
    const game = new Game();
    game.start();
    game.playerAttack([0, 0]);

    const board = game.human.gameboard;
    const shots = board.getMissedAttacks().length + board.hitAttacks.length;

    expect(shots).toBe(1);
  });

  test("rejects attacking the same square twice", () => {
    const game = new Game();
    game.start();
    game.playerAttack([3, 3]);

    expect(game.playerAttack([3, 3])).toBe(false);
  });
});

describe("Game end conditions", () => {
  test("the human wins when every enemy ship is sunk", () => {
    const game = new Game();
    game.start();

    // Replace the enemy fleet with a single one-square ship
    game.computer.gameboard = new Gameboard();
    game.computer.gameboard.placeShip(1, [0, 0], "horizontal");

    game.playerAttack([0, 0]);

    expect(game.isOver()).toBe(true);
    expect(game.winner).toBe(game.human);
  });

  test("the computer wins when every human ship is sunk", () => {
    const game = new Game();
    game.start();

    // Sink the human fleet, then play one more turn so the game notices
    game.human.gameboard.ships.forEach(({ ship }) => {
      for (let i = 0; i < ship.length; i += 1) ship.hit();
    });

    game.playerAttack(findWater(game.computer.gameboard));

    expect(game.isOver()).toBe(true);
    expect(game.winner).toBe(game.computer);
  });

  test("no further attacks are accepted once the game is over", () => {
    const game = new Game();
    game.start();

    game.computer.gameboard = new Gameboard();
    game.computer.gameboard.placeShip(1, [0, 0], "horizontal");
    game.playerAttack([0, 0]);

    expect(game.playerAttack([5, 5])).toBe(false);
  });
});
