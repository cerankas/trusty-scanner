export class Agent {
  static id = 0;

  id = Agent.id++;
  
  dx: number;
  dy: number;


  constructor(public x: number, public y: number, v: number, d: number, public r: number, public c: string) {
    this.dx = v * Math.sin(d);
    this.dy = v * Math.cos(d);
  }

  move(dt: number) {
    this.x += this.dx * dt;
    this.y += this.dy * dt;
  }

  limit(minx: number, miny: number, maxx: number, maxy: number) {
    if (this.x - this.r < minx) this.dx =  Math.abs(this.dx);
    if (this.x + this.r > maxx) this.dx = -Math.abs(this.dx);
    if (this.y - this.r < miny) this.dy =  Math.abs(this.dy);
    if (this.y + this.r > maxy) this.dy = -Math.abs(this.dy);
  }

  draw(ctx: CanvasRenderingContext2D, color = '') {
    ctx.lineWidth = 2;
    ctx.strokeStyle = color || this.c;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, 2*Math.PI);
    ctx.stroke();
  }
}
