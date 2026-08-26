import { Agent } from "./agent";
import { collideAgents } from "./collide";
import { Keyboard } from "./keyboard";
import { Player } from "./player";
import { Screen } from "./screen";
import { rnd } from "./utils";
import { config } from "./config";


const screen = new Screen();
const keyboard = new Keyboard();
const player = new Player(screen.canvas.width / 2, screen.canvas.height/2, config.r, config.playerColor);
const agents: Agent[] = [];


{
  const maxx = screen.canvas.width;
  const maxy = screen.canvas.height;
  for (let i = 0; i < config.activeCount; i++) {
    agents.push(new Agent(
      rnd(maxx),
      rnd(maxy), 
      config.minSpeed + rnd(config.maxSpeed - config.minSpeed),
      rnd(2 * Math.PI), 
      config.r,
      config.activeColor)
    );
  }
  for (let i = 0; i < config.neutralCount; i++) {
    agents.push(new Agent(
      rnd(maxx),
      rnd(maxy),
      config.minSpeed + rnd(config.maxSpeed - config.minSpeed),
      rnd(2 * Math.PI), 
      config.r,
      config.neutralColor)
    );
  }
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
  for (const agent of agents) agent.draw(screen.ctx, config.neutralColor);
  
  screen.normalDrawMode();
  player.draw(screen.ctx);
}


requestAnimationFrame(animate);
