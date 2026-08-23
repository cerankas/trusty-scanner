import { Keyboard } from "./keyboard";
import { Player } from "./player";
import { Screen } from "./screen";


const screen = new Screen();
const keyboard = new Keyboard();
const player = new Player(screen.canvas.width / 2, screen.canvas.height/2);


let lt = 0;

function animate(t: number) {
  const dt = t - lt;
  lt = t;

  requestAnimationFrame(animate);
  screen.clear();
  player.move(keyboard.keys, dt);
  player.draw(screen.ctx);
}


requestAnimationFrame(animate);
