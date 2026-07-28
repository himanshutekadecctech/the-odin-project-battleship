import "./styles.css";
import Game from "./game.js";
import createDomController from "./dom.js";

const game = new Game();
const dom = createDomController(game);

// Show a starting layout so the player has something to look at
game.randomizeHumanShips();
dom.render();
