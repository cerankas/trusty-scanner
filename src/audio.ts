class Voice {
  osc:OscillatorNode;
  gainNode:GainNode;
  lfo:OscillatorNode;
  lfoGain:GainNode;

  updated = true;

  constructor(public ctx: AudioContext, public id: number, public speed: number, public distance: number, public type: number) {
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
    this.osc.frequency.exponentialRampToValueAtTime(Math.max(20, 10000 * speed + 1000 * this.type), now + 0.05);
    this.lfo.frequency.exponentialRampToValueAtTime(Math.max(20, distance / 10), now + 0.05);
    this.gainNode.gain.linearRampToValueAtTime(Math.max(0, Math.min(1, 100 / (distance + 10))) * .5, now + 0.05);
  }
  
  terminate() {
    const now = this.ctx.currentTime;
    this.gainNode.gain.linearRampToValueAtTime(0, now + 0.05);

    setTimeout(() => {
      this.osc.disconnect();
      this.lfo.disconnect();
      this.gainNode.disconnect();
    }, 100);
  }
}


export class Audio {
  ctx: AudioContext | null = null;
  voices: Voice[] = [];

  scanSound(id: number, speed: number, distance: number, type: number) {
    if (!this.ctx) this.ctx = new window.AudioContext();

    for (const voice of this.voices) {
      if (voice.id != id) continue;
      voice.update(speed, distance);
      return;
    }

    this.voices.push(new Voice(this.ctx, id, speed, distance, type));
  }

  resetVoices() {
    for (const voice of this.voices) voice.updated = false;
  }

  purgeVoices() {
    for (const voice of this.voices) {
      if (!voice.updated) {
        voice.terminate();
        this.voices.splice(this.voices.indexOf(voice), 1);
      }
    }
  }
}
