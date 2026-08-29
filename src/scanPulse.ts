export class ScanPulse {
  active = false;

  x = 0;
  y = 0;
  r = 0;

  start(x: number, y: number, r: number) {
    this.active = true;
    this.x = x;
    this.y = y;
    this.r = r;
  }

  update(dt: number, maxx: number, maxy: number) {
    if (!this.active) return;

    this.testTermination(maxx, maxy);

    this.r += dt;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.lineWidth = 10;
    ctx.strokeStyle = '#202020';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, 2 * Math.PI);
    ctx.stroke();
  }

  testTermination(maxx: number, maxy: number) {
    if (Math.hypot(this.x, this.y) > this.r) return;
    if (Math.hypot(this.x, this.y - maxy) > this.r) return;
    
    if (Math.hypot(this.x - maxx, this.y) > this.r) return;
    if (Math.hypot(this.x - maxx, this.y - maxy) > this.r) return;
    
    this.active = false;
  }

  inPulse(x: number, y: number, r: number) {
    const d = Math.hypot(x - this.x, y - this.y);
    if (Math.abs(d - this.r) < r + 20) return true;
    return false;
  }
}
