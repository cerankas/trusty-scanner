import { Agent } from "./agent";
import { collideAgents } from "./collide";
import { Keyboard } from "./keyboard";
import { Player } from "./player";
import { Screen } from "./screen";
import { rnd } from "./utils";
import { config } from "./config";

export class Game {
  screen: Screen;
  keyboard: Keyboard;
  agents: Agent[];
  player: Player;

  score = 0;
  scoreDisplay = document.getElementById('score') ?? (() => {throw Error})();

  constructor() {
    this.screen = new Screen();
    this.keyboard = new Keyboard();
    this.agents = [];
    this.player = new Player(this.screen.width / 2, this.screen.height/2, config.r, config.playerColor);

    this.initAgents();
  }

  initAgents() {
    const maxx = this.screen.width;
    const maxy = this.screen.height;

    for (let i = 0; i < config.activeCount; i++) {
      this.agents.push(new Agent(
        rnd(maxx),
        rnd(maxy), 
        config.minSpeed + rnd(config.maxSpeed - config.minSpeed),
        rnd(2 * Math.PI), 
        config.r,
        config.activeColor)
      );
    }
    
    for (let i = 0; i < config.neutralCount; i++) {
      this.agents.push(new Agent(
        rnd(maxx),
        rnd(maxy),
        config.minSpeed + rnd(config.maxSpeed - config.minSpeed),
        rnd(2 * Math.PI), 
        config.r,
        config.neutralColor)
      );
    }
  }

  move(dt: number) {
    this.player.move(this.keyboard.keys, dt);

    for (const agent of this.agents) agent.move(dt);

    for (const agent of this.agents) agent.limit(0, 0, this.screen.width, this.screen.height);

    for (let i = 0; i < this.agents.length; i++) {
      for (let j = i + 1; j < this.agents.length; j++) {
        collideAgents(this.agents[i], this.agents[j]);
      }
    }
  }

  draw() {
    const ctx = this.screen.ctx;

    this.screen.clear();
    this.player.drawRay(ctx);

    this.screen.onlyOverdrawMode();
    for (const agent of this.agents) agent.draw(ctx);
    
    this.screen.noOverdrawMode();
    for (const agent of this.agents) agent.draw(ctx, config.neutralColor);
    
    this.screen.normalDrawMode();
    this.player.draw(ctx);

    this.scoreDisplay.innerText = `Score: ${this.score}`;
  }
}
