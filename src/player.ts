export class Player {
  tx = 0;
  ty = 0;
  range = 0;
  speed = 0;
  acceleration = .01;
  r = 10;
  c = 'orange';
  mouseButtons = 0;

  constructor(public x: number, public y: number) {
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

  move(keys: Record<string, number>, dt: number) {
    if (keys[' '] || this.mouseButtons) {
      this.speed += this.acceleration * dt;
      if (this.speed > 1) this.speed = 1;
    }
    else {
      this.speed -= this.acceleration * dt;
      if (this.speed < 0) this.speed = 0;
    }

    const dx = this.tx - this.x;
    const dy = this.ty - this.y;
    const d = Math.hypot(dx, dy);

    const vx = dx / d;
    const vy = dy / d;
    
    const delta = this.speed * Math.max(0, d - 50) ** .5 / 20;

    this.x += vx * delta * dt;
    this.y += vy * delta * dt;
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (!ctx) throw Error;

    const dx = this.tx - this.x;
    const dy = this.ty - this.y;

    const range = Math.max(50, Math.hypot(dx, dy));
    const alpha = Math.atan2(dy, dx);
    const width = 90 * (100 / range) ** 2;
    const delta = width / 180 * Math.PI / 2;

    ctx.lineWidth = 1;
    ctx.fillStyle = '#202020';
    ctx.beginPath();
    ctx.arc(this.x, this.y, range, alpha - delta, alpha + delta);
    ctx.lineTo(this.x, this.y);
    ctx.fill();

    ctx.lineWidth = 2;
    ctx.strokeStyle = this.c;
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.r, 0, 2*Math.PI);
    ctx.stroke();
  }
}
