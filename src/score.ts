export class Score {
  current = parseInt(localStorage.getItem('score') ?? '0');
  best = parseInt(localStorage.getItem('bestScore') ?? '0');

  set(score: number, highScoreCallback: (score: number) => void = () => {}) {
    this.current = score;
    localStorage.setItem('score', score.toString());

    if (this.best < score) {
      this.best = score;
      localStorage.setItem('bestScore', score.toString());
      highScoreCallback(score);
    }
  }

  get milestone() { return Math.floor(this.best / 10) * 10; }
}
