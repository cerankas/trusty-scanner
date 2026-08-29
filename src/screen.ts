export class Screen {
  canvas = <HTMLCanvasElement> document.getElementById('canvas');
  ctx = this.canvas.getContext('2d') ?? (() => {throw Error})();

  scale = 1;
  mustRedraw = false;

  constructor() {
    this.resize();
    window.addEventListener('resize', this.resize);
    window.oncontextmenu = () => false;
  }

  get width() { return this.canvas.width / this.scale; }
  get height() { return this.canvas.height / this.scale; }

  fromScreen(x: number, y: number): [number, number] { return [x / this.scale, y / this.scale]; }

  resize = () => {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    
    this.scale = (window.innerWidth * window.innerHeight / (2560 * 1440)) ** .5;
    
    this.ctx.reset();
    this.ctx.scale(this.scale, this.scale);

    this.mustRedraw = true;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.width, this.height);
  }

  normalDrawMode() {
    this.ctx.globalCompositeOperation = 'source-over';
  }

  onlyOverdrawMode() {
    this.ctx.globalCompositeOperation = 'source-atop';
  }

  noOverdrawMode() {
    this.ctx.globalCompositeOperation = 'destination-over';
  }
}
