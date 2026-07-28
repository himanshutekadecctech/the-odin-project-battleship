import Player from "./player.js";
import Gameboard from "./gameboard.js";

describe("Player", () => {
  test("has its own gameboard", () => {
    const player = new Player("You");
    expect(player.gameboard).toBeInstanceOf(Gameboard);
  });

  test("two players do not share a gameboard", () => {
    const one = new Player("You");
    const two = new Player("Computer", true);

    one.gameboard.receiveAttack([0, 0]);

    expect(one.gameboard.getMissedAttacks()).toHaveLength(1);
    expect(two.gameboard.getMissedAttacks()).toHaveLength(0);
  });

  test("knows whether it is a computer player", () => {
    expect(new Player("You").isComputer).toBe(false);
    expect(new Player("Computer", true).isComputer).toBe(true);
  });
});

describe("Player randomMove", () => {
  test("returns a coordinate on the board", () => {
    const computer = new Player("Computer", true);
    const enemy = new Gameboard();
    const [row, col] = computer.randomMove(enemy);

    expect(row).toBeGreaterThanOrEqual(0);
    expect(row).toBeLessThan(enemy.size);
    expect(col).toBeGreaterThanOrEqual(0);
    expect(col).toBeLessThan(enemy.size);
  });

  test("never picks a square that has already been attacked", () => {
    const computer = new Player("Computer", true);
    const enemy = new Gameboard();
    const seen = new Set();

    // Play out the whole board
    for (let i = 0; i < enemy.size * enemy.size; i += 1) {
      const move = computer.randomMove(enemy);
      expect(move).not.toBeNull();
      expect(seen.has(String(move))).toBe(false);

      seen.add(String(move));
      enemy.receiveAttack(move);
    }

    expect(seen.size).toBe(enemy.size * enemy.size);
  });

  test("returns null when the whole board has been attacked", () => {
    const computer = new Player("Computer", true);
    const enemy = new Gameboard();

    for (let row = 0; row < enemy.size; row += 1) {
      for (let col = 0; col < enemy.size; col += 1) {
        enemy.receiveAttack([row, col]);
      }
    }

    expect(computer.randomMove(enemy)).toBeNull();
  });
});
