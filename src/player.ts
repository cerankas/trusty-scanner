export class Player {
  // coordinates of ray target
  tx: number;
  ty: number;
  
  alpha = 0; // ray heading
  delta = 0; // ray angular half-width
  
  // coordinates of ray end corners
  // used for determining agent visibility
  // for scaning sound generation
  x1 = 0;
  y1 = 0;
  x2 = 0;
  y2 = 0;
  
  range = 0; // ray length
  
  speed = 0;
  acceleration: number;

  pulseCooldown = 0;
  rayCharge = 0;

  constructor(public x: number, public y: number, public r: number, public c: string) {
    this.tx = this.x;
    this.ty = this.y;
    this.acceleration = this.r / 100;
  }

  setTarget(x: number, y: number) {
    this.tx = x;
    this.ty = y;
  }

  move(dt: number, go: boolean) {
    if (go) {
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
  
  cooldown(dt: number) {
    this.pulseCooldown = Math.max(0, this.pulseCooldown - dt / 10000);
    if (this.rayCharge < 1) this.rayCharge = Math.min(1, this.rayCharge + dt / 250);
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

    const range = Math.max(5 * this.r, Math.hypot(dx, dy) + 80) * this.rayCharge;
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
    
    if (this.pulseCooldown) {
      ctx.strokeStyle = 'white';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r - 2, 1.5 * Math.PI, (1.5 - 2 * this.pulseCooldown) * Math.PI, true);
      ctx.stroke();
    }
  }
}
