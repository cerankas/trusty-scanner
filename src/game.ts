import { Agent } from "./agent";
import { collideAgents, areColliding } from "./collide";
import { Player } from "./player";
import { Screen } from "./screen";
import { rnd } from "./utils";
import { config } from "./config";
import { Audio } from "./audio";
import { DestructionEffect } from "./desctructionEffect";


export class Game {
  screen: Screen;
  audio: Audio;

  agents: Agent[];
  player: Player;
  
  effects: DestructionEffect[] = [];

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
    for (let i = 0; i < 1000000; i++) {
      let x: number;
      let y: number;

      const v = config.minSpeed + rnd(config.maxSpeed - config.minSpeed);
      const d = rnd(2 * Math.PI);

      let dx = v * Math.cos(d);
      let dy = v * Math.sin(d);

      if (onScreen) {
        // inside screen
        x = config.r + rnd(this.screen.width - config.r);
        y = config.r + rnd(this.screen.height - config.r);
      }
      else {
        if (rnd(2) < 1) {
          // behind horizontal edge
          x = config.r + rnd(this.screen.width - config.r);
          y = (rnd(2) < 1) ? -config.r : this.screen.height + config.r;

          if (Math.abs(dx) > Math.abs(dy)) [dx, dy] = [dy, dx];
        }
        else {
          // behind vertical edge          
          x = (rnd(2) < 1) ? -config.r : this.screen.width + config.r;
          y = config.r + rnd(this.screen.height - config.r);

          if (Math.abs(dx) < Math.abs(dy)) [dx, dy] = [dy, dx];
        }
      }

      const playerDistanceLimit = onScreen ? config.r * 10 : config.r * 50;
      if (Math.hypot(x - this.player.x, y - this.player.y) < playerDistanceLimit) continue;

      let collision = false;
      for (const a of this.agents) {
        if (Math.hypot(x - a.x, y - a.y) < 2 * config.r) collision = true;
      }
      if (collision) continue;
      
      const r = config.r;
      const c = active ? config.activeColor : config.neutralColor;
      
      this.agents.push(new Agent(x, y, dx, dy, r, c));
      return;
    }

    throw Error('Could not generate valid coordinates for spawning an agent');
  } 

  move(dt: number) {
    if (this.paused) return;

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

    for (let i = this.effects.length - 1; i >= 0; i--) {
      const e = this.effects[i];
      if (e.terminated) this.effects.splice(i, 1);
      else e.update(dt, this.player);
    } 
  }

  draw() {
    if (this.paused && !this.screen.mustRedraw) return;
    this.screen.mustRedraw = false;

    const ctx = this.screen.ctx;

    this.screen.clear();
    this.player.drawRay(ctx);

    this.screen.onlyOverdrawMode();
    for (const agent of this.agents) agent.draw(ctx);
    
    this.screen.noOverdrawMode();
    for (const agent of this.agents) agent.draw(ctx, config.neutralColor);
    
    this.screen.normalDrawMode();
    this.player.draw(ctx);

    for (const e of this.effects) e.draw(ctx);

    this.scoreDisplay.innerText = `Score: ${this.score}`;
  }

  updateAudio() {
    this.audio.resetVoices();

    if (!this.paused) {
      
      for (const agent of this.agents) {
        const {x, y, r} = agent;
        
        if (this.player.inRay(x, y, r)) {
      
          const speed = Math.hypot(agent.dx, agent.dy);
          const distance = Math.hypot(this.player.x - agent.x, this.player.y - agent.y);
          const type = agent.c == 'green' ? 1 : 0;

          this.audio.scanSound(agent.id, speed, distance, type);
        }
      }
    }

    this.audio.purgeVoices();
  }

  onAgentHit(agent: Agent) {
    if (agent.c == config.activeColor) {
      this.effects.push(new DestructionEffect(agent, this.player));
      this.agents.splice(this.agents.indexOf(agent), 1);
      this.score++;
      this.audio.scoreSound(1);
      this.spawnAgent(true, false);
      this.spawnAgent(false, false);
    }
    else {
      this.effects.push(new DestructionEffect(agent));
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
  }
}
