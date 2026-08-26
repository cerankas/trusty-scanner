export class Screen {
  canvas = <HTMLCanvasElement> document.getElementById('canvas');
  ctx = this.canvas.getContext('2d') ?? (() => {throw Error})();

  constructor() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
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
