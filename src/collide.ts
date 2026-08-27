interface Collidable {
  x: number;
  y: number;
  r: number;
}

interface CollidableAgent extends Collidable {
  dx: number;
  dy: number;
}


export function areColliding(a: Collidable, b: Collidable) {
  if (a == b) return false; // same agent

  const d = Math.hypot(a.x - b.x, a.y - b.y);
  if (d > a.r + b.r) return false; // not colliding

  return true;
}


export function collideAgents(a: CollidableAgent, b: CollidableAgent) {
  if (a == b) return; // same agent

  const d = Math.hypot(a.x - b.x, a.y - b.y);
  if (d > a.r + b.r) return; // not colliding
  
  const d2 = Math.hypot(a.x + a.dx - b.x - b.dx, a.y + a.dy - b.y - b.dy);
  if (d2 > d) return; // moving away

  const ma = a.r ** 2;
  const mb = b.r ** 2;
  const mm = ma + mb;
  const xab = a.x - b.x;
  const yab = a.y - b.y;
  const vxab = a.dx - b.dx;
  const vyab = a.dy - b.dy;
  const xy = xab ** 2 + yab ** 2;
  const c = 2 / mm * (xab * vxab + yab * vyab) / xy;

  a.dx -= mb * c * xab;
  a.dy -= mb * c * yab;
  b.dx += ma * c * xab;
  b.dy += ma * c * yab;
}
