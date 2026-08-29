import { rnd } from "./utils";


class Particle {
  constructor(
    public x: number, public y: number, 
    public dx: number, public dy: number, 
    public tx: number, public ty: number, 
    public c: string, 
    public t: number, 
    public track: boolean
  ) {}

  get terminated() { return this.t > 1; }

  update(dt: number, target: {x: number, y: number}) {
    this.t += dt / 250;

    this.x += this.dx * dt;
    this.y += this.dy * dt;

    this.tx += this.dx * dt;
    this.ty += this.dy * dt;

    if (this.track) {
      this.tx = target.x;
      this.ty = target.y;
    }
  }
  
  draw(ctx: CanvasRenderingContext2D) {
    if (this.t > 1) return;

    const dx = this.tx - this.x;
    const dy = this.ty - this.y;
    
    const v = Math.sin(Math.PI * (Math.max(0, this.t) - .5)) * .5 + .5;

    ctx.lineWidth = 2;
      ctx.strokeStyle = this.c;
    ctx.strokeRect(this.x + dx * v, this.y + dy * v, 1, 1);
  }
}


export class DestructionEffect {
  particles: Particle[] = []
 
  constructor(
    source: {x: number, y: number, dx: number, dy: number, r: number, c: string}, 
    target: {x: number, y: number} | null = null
  ) {
    for (let i = 0; i < 100; i++) {
      
      const d = rnd(2 * Math.PI);
      const m = 1 + rnd(5);

      const dx = Math.sin(d) * source.r;
      const dy = Math.cos(d) * source.r;
      
      this.particles.push(target ?
        new Particle(
          source.x + dx, source.y + dy, 
          source.dx, source.dy, 
          target.x, target.y, 
          source.c, -rnd(.5), true
        ) :
        new Particle(
          source.x + dx, source.y + dy, 
          source.dx, source.dy, 
          source.x + m * dx, source.y + m * dy, 
          source.c, -rnd(.5), false
        )
      );
    }
  }

  get terminated() { return this.particles.every(p => p.terminated); }

  update(dt: number, target: {x: number, y: number}) {
    for (const p of this.particles) p.update(dt, target);
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (const p of this.particles) p.draw(ctx);
  }
}