export class Player {
  tx: number;
  ty: number;
  alpha = 0;
  delta = 0;
  x1 = 0;
  y1 = 0;
  x2 = 0;
  y2 = 0;
  range = 0;
  speed = 0;
  acceleration: number;
  mouseButtons = 0;

  constructor(public x: number, public y: number, public r: number, public c: string) {
    this.tx = this.x;
    this.ty = this.y;
    this.acceleration = this.r / 100;
    window.addEventListener('pointermove', this.pointermove);
    window.addEventListener('pointerdown', this.pointerdown);
    window.addEventListener('pointerup', this.pointerup);
  }

  pointermove = (e: MouseEvent) => {
    this.tx = e.x;
    this.ty = e.y;
  }

  pointerdown = (e: MouseEvent) => {
    this.mouseButtons = e.buttons;
  }

  pointerup = (e: MouseEvent) => {
    this.mouseButtons = e.buttons;
  }

  move(dt: number) {
    if (this.mouseButtons) {
      this.speed += this.acceleration * dt;
      if (this.speed > 1) this.speed = 1;
    }
    else {
      this.speed -= this.acceleration * dt;
      if (this.speed < 0) this.speed = 0;
    }

    const dx = this.tx - this.x;
    const dy = this.ty - this.y;
    const d = Math.max(1, Math.hypot(dx, dy));

    const vx = dx / d;
    const vy = dy / d;
    
    const delta = this.speed * Math.max(0, d - this.r) ** .5 / 20;

    this.x += vx * delta * dt;
    this.y += vy * delta * dt;
  }

  limit(minx: number, miny: number, maxx: number, maxy: number) {
    if (this.x < minx + this.r) this.x = minx + this.r;
    if (this.x > maxx - this.r) this.x = maxx - this.r;
    if (this.y < miny + this.r) this.y = miny + this.r;
    if (this.y > maxy - this.r) this.y = maxy - this.r;
  }

  drawRay(ctx: CanvasRenderingContext2D) {
    const dx = this.tx - this.x;
    const dy = this.ty - this.y;

    const range = Math.max(5 * this.r, Math.hypot(dx, dy) + 80);
    const alpha = Math.atan2(dy, dx);
    const width = 90 * (10 * this.r / range) ** 2;
    const delta = width / 180 * Math.PI / 2;

    ctx.fillStyle = '#202020';
    ctx.beginPath();
    ctx.arc(this.x, this.y, range, alpha - delta, alpha + delta);
    ctx.lineTo(this.x, this.y);
    ctx.fill();

    this.alpha = alpha;
    this.range = range;
    this.delta = delta;

    this.x1 = this.x + dx * Math.cos(delta) - dy * Math.sin(delta);
    this.y1 = this.y + dx * Math.sin(delta) + dy * Math.cos(delta);
    this.x2 = this.x + dx * Math.cos(delta) + dy * Math.sin(delta);
    this.y2 = this.y - dx * Math.sin(delta) + dy * Math.cos(delta);
  }

  inRay(x: number, y: number, r: number) {
    const dx = x - this.x;
    const dy = y - this.y;

    const range = Math.hypot(dx, dy)
    const alpha = Math.atan2(dy, dx);

    let delta = Math.abs((alpha - this.alpha) % (2 * Math.PI));
    if (delta > Math.PI) delta = 2 * Math.PI - delta;

    if (range < this.range + r && delta < this.delta) return true;

    if (range < this.range && delta < this.delta + Math.atan2(r, range)) return true;

    if (Math.hypot(x - this.x1, y - this.y1) < r) return true;
    if (Math.hypot(x - this.x2, y - this.y2) < r) return true;

    return false;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.lineWidth = 2;
    ctx.strokeStyle = this.c;
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.r, 0, 2*Math.PI);
    ctx.stroke();
  }
}
