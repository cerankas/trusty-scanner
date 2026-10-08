export class Score {
  current = 0;
  best = parseInt(localStorage.getItem('bestScore') ?? '0');

  set(score: number) {
    this.current = score;
    if (this.best < score) {
      this.best = score;
      localStorage.setItem('bestScore', score.toString());
    }
  }
}
