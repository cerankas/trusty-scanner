export class Player {
  tx = 0;
  ty = 0;
  range = 0;
  width = 30;
  r = 10;
  c = 'red';
  shoot = false;
  speed = .2;

  constructor(public x: number, public y: number) {
    window.addEventListener('pointermove', this.pointermove);
    window.addEventListener('pointerdown', this.pointerdown);
    window.addEventListener('pointerup', this.pointerup);
    window.addEventListener('wheel', this.wheel);
  }

  pointermove = (e: MouseEvent) => {
    this.tx = e.x;
    this.ty = e.y;
  }

  pointerdown = () => {
    this.shoot = true;
  }

  pointerup = () => {
    this.shoot = false;
  }

  wheel = (e: WheelEvent) => {
    this.width -= e.deltaY / 20;
    if (this.width < 2) this.width = 5;
    if (this.width > 90) this.width = 90;
  }

  move(keys: Record<string, number>, dt: number) {
    const delta = this.speed * dt;
    if (keys.w || keys.ArrowUp)    this.y -= delta;
    if (keys.s || keys.ArrowDown)  this.y += delta;
    if (keys.a || keys.ArrowLeft)  this.x -= delta;
    if (keys.d || keys.ArrowRight) this.x += delta;
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (!ctx) throw Error;

    const dx = this.tx - this.x;
    const dy = this.ty - this.y;

    const range = Math.hypot(dx, dy);
    const alpha = Math.atan2(dy, dx);
    const delta = this.width / 180 * Math.PI / 2;

    ctx.lineWidth = 1;
    ctx.fillStyle = this.shoot ? '#303030' : '#101010';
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
