import { Agent } from "./agent";
import { collideAgents, areColliding } from "./collide";
import { Player } from "./player";
import { Screen } from "./screen";
import { rnd } from "./utils";
import { config } from "./config";
import { Audio } from "./audio";

export class Game {
  screen: Screen;
  audio: Audio;

  agents: Agent[];
  player: Player;

  score = 0;
  scoreDisplay = document.getElementById('score') ?? (() => {throw Error})();

  paused = true;
  pausedMessage = document.getElementById('pause') ?? (() => {throw Error})();

  mouseButtons = 0;

  constructor() {
    this.screen = new Screen();
    this.audio = new Audio();

    this.agents = [];
    this.player = new Player(this.screen.width / 2, this.screen.height/2, config.r, config.playerColor);

    this.initAgents();

    window.addEventListener('keypress', this.onkeypress);
    window.addEventListener('pointermove', this.pointermove);
    window.addEventListener('pointerdown', this.pointerdown);
    window.addEventListener('pointerup', this.pointerup);

    this.pausedMessage.addEventListener('click', () => this.setPaused(false));
    
    this.setPaused(this.paused);
  }

  initAgents() {
    for (let i = 0; i < config.activeCount; i++) this.spawnAgent(true);
    for (let i = 0; i < config.neutralCount; i++) this.spawnAgent(false);
  }

  spawnAgent(active: boolean, onScreen = true) {
    const hv = rnd(2) < 1;
    const x = onScreen ||  hv? rnd(this.screen.width) : (rnd(2) < 1 ? -rnd(config.r) : this.screen.width + rnd(config.r));
    const y = onScreen || !hv? rnd(this.screen.height) : (rnd(2) < 1 ? -rnd(config.r) : this.screen.height + rnd(config.r));

    const v = config.minSpeed + rnd(config.maxSpeed - config.minSpeed);
    const d = rnd(2 * Math.PI);

    const r = config.r;
    const c = active ? config.activeColor : config.neutralColor;

    this.agents.push(new Agent(x, y, v, d, r, c));
  } 

  move(dt: number) {
    this.player.move(dt, this.mouseButtons != 0);

    this.player.limit(0, 0, this.screen.width, this.screen.height);

    for (const agent of this.agents) agent.move(dt);

    for (const agent of this.agents) agent.limit(0, 0, this.screen.width, this.screen.height);

    for (let i = 0; i < this.agents.length; i++) {
      for (let j = i + 1; j < this.agents.length; j++) {
        collideAgents(this.agents[i], this.agents[j]);
      }
    }

    for (const agent of this.agents) {
      if (areColliding(this.player, agent)) {
        this.onAgentHit(agent);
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

  updateAudio() {
    this.audio.resetVoices();

    for (const agent of this.agents) {
      const {x, y, r} = agent;
      if (this.player.inRay(x, y, r)) {
        const speed = Math.hypot(agent.dx, agent.dy);
        const distance = Math.hypot(this.player.x - agent.x, this.player.y - agent.y);
        const type = agent.c == 'green' ? 1 : 0;

        this.audio.scanSound(agent.id, speed, distance, type);
      }
    }

    this.audio.purgeVoices();
  }

  onAgentHit(agent: Agent) {
    if (agent.c == config.activeColor) {
      this.agents.splice(this.agents.indexOf(agent), 1);
      this.score++;
      this.audio.scoreSound(1);
      this.spawnAgent(true, false);
      this.spawnAgent(false, false);
    }
    else {
      this.agents.splice(this.agents.indexOf(agent), 1);
      if (this.score > 0) this.score--;
      else this.spawnAgent(false, false);
      this.audio.scoreSound(-1);
    }
  }

  onkeypress = (e: KeyboardEvent) => {
    if (e.key == ' ') this.setPaused(!this.paused);
  }

  pointermove = (e: MouseEvent) => {
    this.player.setTarget(...this.screen.fromScreen(e.x, e.y));
  }

  pointerdown = (e: MouseEvent) => {
    this.mouseButtons = e.buttons;
  }

  pointerup = (e: MouseEvent) => {
    this.mouseButtons = e.buttons;
  }


  setPaused(state: boolean) {
    this.paused = state;
    this.pausedMessage.hidden = !state;
    
    if (this.paused) {
      this.audio.resetVoices();
      this.audio.purgeVoices();
      console.log(this.audio.voices)
    }
  }
}
