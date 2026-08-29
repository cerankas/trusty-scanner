import { config } from "./config";
import { rnd2 } from "./utils";

export class Agent {
  static id = 0;

  id = Agent.id++;
  scanTimer = 0;
  c: string;
  
  constructor(public x: number, public y: number, public dx: number, public dy: number, public r: number, public active: boolean) {
    this.c = this.active ? config.activeColor : config.neutralColor;
  }

  move(dt: number) {
    this.x += this.dx * dt;
    this.y += this.dy * dt;

    this.scanTimer = Math.max(0, this.scanTimer - dt / 1000);
  }

  limit(minx: number, miny: number, maxx: number, maxy: number) {
    if (this.x - this.r < minx) this.dx =  Math.abs(this.dx);
    if (this.x + this.r > maxx) this.dx = -Math.abs(this.dx);
    if (this.y - this.r < miny) this.dy =  Math.abs(this.dy);
    if (this.y + this.r > maxy) this.dy = -Math.abs(this.dy);
  }

  draw(ctx: CanvasRenderingContext2D, exposed: boolean) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = (exposed || this.scanTimer) ? this.c : config.neutralColor;
    ctx.beginPath();
    ctx.arc(this.x + (this.scanTimer ? rnd2(2) : 0), this.y + (this.scanTimer ? rnd2(2) : 0), this.r, 0, 2*Math.PI);
    ctx.stroke();
  }
}
