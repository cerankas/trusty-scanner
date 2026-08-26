import { Agent } from "./agent";
import { collideAgents } from "./collide";
import { Keyboard } from "./keyboard";
import { Player } from "./player";
import { Screen } from "./screen";
import { rnd, rnd2 } from "./utils";


const screen = new Screen();
const keyboard = new Keyboard();
const player = new Player(screen.canvas.width / 2, screen.canvas.height/2);
const agents: Agent[] = [];


{
  const maxx = screen.canvas.width;
  const maxy = screen.canvas.height;
  for (let i = 0; i < 10; i++) agents.push(new Agent(rnd(maxx), rnd(maxy), rnd2(.1), rnd2(.1), 10, 'red'));
  for (let i = 0; i < 100; i++) agents.push(new Agent(rnd(maxx), rnd(maxy), rnd2(.03), rnd2(.03), 10, 'green'));
}


let lt = 0;

function animate(t: number) {
  const dt = t - lt;
  lt = t;

  requestAnimationFrame(animate);
  
  player.move(keyboard.keys, dt);
  for (const agent of agents) agent.move(dt);
  for (const agent of agents) agent.limit(0, 0, screen.canvas.width, screen.canvas.height);
  for (let i = 0; i < agents.length; i++) {
    for (let j = i + 1; j < agents.length; j++) {
      collideAgents(agents[i], agents[j]);
    }
  }
  
  screen.clear();
  player.drawRay(screen.ctx);

  screen.onlyOverdrawMode();
  for (const agent of agents) agent.draw(screen.ctx);
  
  screen.noOverdrawMode();
  for (const agent of agents) agent.draw(screen.ctx, 'green');
  
  screen.normalDrawMode();
  player.draw(screen.ctx);
}


requestAnimationFrame(animate);
