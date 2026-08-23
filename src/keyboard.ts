export class Keyboard {
  keys: Record<string, number> = {}
  constructor() {
    window.addEventListener('keydown', this.keydown);
    window.addEventListener('keyup', this.keyup);
  }

  keydown = (e: KeyboardEvent) => {
    this.keys[e.key] = 1;
  }

  keyup = (e: KeyboardEvent) => {
    this.keys[e.key] = 0;
  }
}
