class Voice {
  osc:OscillatorNode;
  gainNode:GainNode;
  lfo:OscillatorNode;
  lfoGain:GainNode;

  updated = true;

  constructor(public ctx: AudioContext, public id: number, public speed: number, public distance: number, public active: boolean) {
    this.osc = this.ctx.createOscillator();
    this.osc.type = "sine";
    
    this.gainNode = this.ctx.createGain();
    this.gainNode.gain.value = 0;
    
    this.lfo = this.ctx.createOscillator();
    this.lfo.type = "sine";
    this.lfo.frequency.value = 20;
    
    this.lfoGain = this.ctx.createGain();
    this.lfoGain.gain.value = 100;
    
    this.lfo.connect(this.lfoGain);
    this.lfoGain.connect(this.osc.frequency);
    
    this.osc.connect(this.gainNode);
    this.gainNode.connect(this.ctx.destination);
    
    this.osc.start();
    this.lfo.start();
  }

  update(speed: number, distance: number) {
    this.speed = speed;
    this.distance = distance;
    this.updated = true;

    const now = this.ctx.currentTime;
    this.osc.frequency.exponentialRampToValueAtTime(Math.max(20, 10000 * speed + (this.active ? 1000 : 0)), now + 0.05);
    this.lfo.frequency.exponentialRampToValueAtTime(Math.max(20, distance / 10), now + 0.05);
    this.gainNode.gain.linearRampToValueAtTime(Math.max(0, Math.min(.3, 100 / (distance + 10))) * .5, now + 0.05);
  }
  
  terminate() {
    const now = this.ctx.currentTime;

    this.gainNode.gain.linearRampToValueAtTime(0, now + .05);
    
    this.osc.stop(now + .05);
    this.lfo.stop(now + .05);

    this.osc.onended = () => {
      this.osc.disconnect();
      this.lfo.disconnect();
      this.gainNode.disconnect();
      this.lfoGain.disconnect();
    };
  }
}


export class Audio {
  ctx: AudioContext | null = null;
  voices: Voice[] = [];

  constructor() {
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.ctx?.suspend(); else this.ctx?.resume(); });
  }

  scanSound(id: number, speed: number, distance: number, active: boolean) {
    if (!this.ctx) this.ctx = new window.AudioContext();

    for (const voice of this.voices) {
      if (voice.id != id) continue;
      voice.update(speed, distance);
      return;
    }

    this.voices.push(new Voice(this.ctx, id, speed, distance, active));
  }

  scoreSound(delta: number) {
    if (!this.ctx) this.ctx = new window.AudioContext();
    scoreSound(this.ctx, delta);
  }

  resetVoices() {
    for (const voice of this.voices) voice.updated = false;
  }

  purgeVoices() {
    for (let i = this.voices.length - 1; i >= 0; i--) {
      if (!this.voices[i].updated) {
        this.voices[i].terminate();
        this.voices.splice(i, 1);
      }
    }
  }
}


function scoreSound(ctx: AudioContext, delta: number) {
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  osc.type = "triangle";

  const gainNode = ctx.createGain();
  gainNode.gain.setValueAtTime(0, now);

  gainNode.gain.linearRampToValueAtTime(1, now + 0.05);

  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

  if (delta > 0) {
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(2000, now + 0.3);
  }
  else {
    osc.frequency.setValueAtTime(2000, now);
    osc.frequency.exponentialRampToValueAtTime(400, now + 0.3);
  }

  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 60;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 120;
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.55);

  lfo.start(now);
  lfo.stop(now + 0.55);

  osc.onended = () => {
    osc.disconnect();
    lfo.disconnect();
    lfoGain.disconnect();
    gainNode.disconnect();
  };
}
