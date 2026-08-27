import { Game } from "./game";


const game = new Game();


let lastTime = 0;

function animate(time: number) {
  const dt = time - lastTime;
  lastTime = time;

  requestAnimationFrame(animate);
  
  game.move(dt);
  game.draw();
}


requestAnimationFrame(animate);
