import { Agent } from "./agent";
import { collideAgents, areColliding } from "./collide";
import { Player } from "./player";
import { Screen } from "./screen";
import { rnd } from "./utils";
import { config } from "./config";
import { Audio } from "./audio";
import { DestructionEffect } from "./desctructionEffect";
import { ScanPulse } from "./scanPulse";
import { Score } from "./score";
import { Firebase } from "./firebase";


export class Game {
  screen: Screen;
  audio: Audio;

  agents: Agent[];
  player: Player;

  firebase: Firebase;
  
  effects: DestructionEffect[] = [];
  scanPulse = new ScanPulse();

  score = new Score();
  scoreDisplay = document.getElementById('score') ?? (() => {throw Error})();
  bestScoreDisplay = document.getElementById('bestScore') ?? (() => {throw Error})();
  leaderboardDisplay = document.getElementById('leaderboard') ?? (() => {throw Error})();
  
  started = false;
  paused = true;
  pausedMessage = document.getElementById('pauseDiv') ?? (() => {throw Error})();
  unpauseButton = document.getElementById('unpauseButton') ?? (() => {throw Error})();

  restartZeroButton = document.getElementById('restartZero') ?? (() => {throw Error})();
  restartBestButton = document.getElementById('restartBest') ?? (() => {throw Error})();

  go = false;

  constructor() {
    this.screen = new Screen();
    this.audio = new Audio();

    this.agents = [];
    this.player = new Player(this.screen.width / 2, this.screen.height / 2, config.r, config.playerColor);

    this.firebase = new Firebase();

    this.initAgents();

    window.addEventListener('keypress', this.onkeypress);
    window.addEventListener('mousemove', this.mousemove);
    window.addEventListener('mousedown', this.mousedown);
    window.addEventListener('mouseup', this.mouseup);

    this.restartZeroButton.addEventListener('click', () => this.restart(0));
    this.restartBestButton.addEventListener('click', () => this.restart(this.score.milestone));
    this.unpauseButton.addEventListener('click', () => this.setPaused(false));
    
    this.leaderboardDisplay.innerHTML = localStorage.getItem('leaderboardCache') ?? '';

    this.setPaused(this.paused);
  }

  restart(score: number) {
    this.player.x = this.screen.width / 2;
    this.player.y = this.screen.height / 2;
    this.player.pulseCooldown = 0;
    this.player.rayCharge = 0;
    this.scanPulse.active = false;

    this.score.set(score); 
    this.initAgents(); 
    this.setPaused(false);
  }

  initAgents() {
    this.agents = [];
    for (let i = 0; i < config.activeCount; i++) this.spawnAgent(true);
    for (let i = 0; i < config.neutralCount + this.score.current; i++) this.spawnAgent(false);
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
      
      this.agents.push(new Agent(x, y, dx, dy, config.r, active));
      return;
    }

    throw Error('Could not generate valid coordinates for spawning an agent');
  } 

  move(dt: number) {
    if (this.paused) return;

    this.player.move(dt, this.go);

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

    this.scanPulse.update(dt, this.screen.width, this.screen.height);
    if (!this.scanPulse.active) this.player.cooldown(dt);
  }

  draw() {
    if (this.paused && !this.screen.mustRedraw) return;
    this.screen.mustRedraw = false;

    const ctx = this.screen.ctx;

    this.screen.clear();
    if (!this.scanPulse.active) this.player.drawRay(ctx);
    else this.scanPulse.draw(ctx);

    this.screen.onlyOverdrawMode();
    for (const agent of this.agents) agent.draw(ctx, true);
    
    this.screen.noOverdrawMode();
    for (const agent of this.agents) agent.draw(ctx, false);
    
    this.screen.normalDrawMode();
    this.player.draw(ctx);

    for (const e of this.effects) e.draw(ctx);

    this.scoreDisplay.innerText = `Score: ${this.score.current}`;
  }

  updateAudio() {
    this.audio.resetVoices();

    if (!this.paused) {
      
      for (const agent of this.agents) {
        const {x, y, r} = agent;

        const inPulseOrRay = this.scanPulse.active ? this.scanPulse.inPulse(x, y, r) : this.player.inRay(x, y, r);

        if (inPulseOrRay) {
      
          const speed = Math.hypot(agent.dx, agent.dy);
          const distance = Math.hypot(this.player.x - agent.x, this.player.y - agent.y);

          this.audio.scanSound(agent.id, speed, distance, agent.active);
         
          if (this.scanPulse.active) agent.scanTimer = 1;
        }
      }
    }

    this.audio.purgeVoices();
  }

  onAgentHit(agent: Agent) {
    if (agent.active) {
      this.effects.push(new DestructionEffect(agent, this.player));
      this.agents.splice(this.agents.indexOf(agent), 1);
      this.score.set(this.score.current + 1, this.firebase.sendScore);
      this.audio.scoreSound(1);
      this.spawnAgent(true, false);
      this.spawnAgent(false, false);
    }
    else {
      this.effects.push(new DestructionEffect(agent));
      this.agents.splice(this.agents.indexOf(agent), 1);
      if (this.score.current > 0) this.score.set(this.score.current - 1);
      else this.spawnAgent(false, false);
      this.audio.scoreSound(-1);
    }
  }

  onkeypress = (e: KeyboardEvent) => {
    if (e.key == ' ') this.setPaused(!this.paused);
  }

  mousemove = (e: MouseEvent) => {
    this.player.setTarget(...this.screen.fromScreen(e.x, e.y));
  }

  mousedown = (e: MouseEvent) => {
    if (e.button == 0) this.go = true;
    
    if (e.button == 2 && !this.player.pulseCooldown) {
      this.scanPulse.start(this.player.x, this.player.y, this.player.r);
      this.player.pulseCooldown = 1;
      this.player.rayCharge = 0;
    }
  }

  mouseup = (e: MouseEvent) => {
    if (e.button == 0) this.go = false;
  }

  setPaused(state: boolean) {
    this.paused = state;
    this.pausedMessage.hidden = !state;

    if (!state) {
      this.started = true;
      return;
    };

    if (this.started) this.unpauseButton.innerText = `Continue`;
    if (!this.started && this.score.current) this.unpauseButton.innerText = 'Continue last game';

    this.bestScoreDisplay.hidden = !this.score.best;
    this.bestScoreDisplay.innerText = `Your best score: ${this.score.best}`;
    
    this.restartZeroButton.hidden = !this.score.current;
    this.restartBestButton.hidden = !this.score.milestone;
    this.restartBestButton.innerText = `Restart from ${this.score.milestone}`;

    this.firebase.getScores(scores => {
      const data = [];
      for (let id in scores) {
        const {nick, score} = scores[id];
        data.push({id, nick, score});
      }
      
      data.sort((a, b) => b.score - a.score);
      
      const rows = []
      for (let i = 0; i < data.length; i++) {
        const {id, nick, score} = data[i];
        rows.push(`<span style="display: flex; justify-content: space-between; color: ${id == this.firebase.uid ? 'aquamarine' : 'white'}"><span>${i + 1}. ${nick}</span><span>&nbsp;${score}</span></span>`)
      }

      this.leaderboardDisplay.innerHTML = rows.join('');
      
      localStorage.setItem('leaderboardCache', this.leaderboardDisplay.innerHTML);
    });
  }
}
