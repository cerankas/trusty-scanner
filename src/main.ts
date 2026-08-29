import { Game } from "./game";


const game = new Game();
game.draw();

let lastTime = 0;

function animate(time: number) {
  const dt = Math.min(50, time - lastTime);
  lastTime = time;

  requestAnimationFrame(animate);
  
  game.move(dt);
  game.draw();
  game.updateAudio();
}


requestAnimationFrame(animate);
