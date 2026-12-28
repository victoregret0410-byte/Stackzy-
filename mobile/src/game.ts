export const WIDTH = 6,
  HEIGHT = 8;
export const names = ["rose", "jaune", "verte", "bleue", "violette", "orange"];
export type Piece = { id: number; color: number };
export type Grid = Piece[][];
export type Game = {
  echo: number;
  vision: boolean;
  columns: Grid;
  current: number;
  next: number;
  score: number;
  moves: number;
  bestChain: number;
  cleared: number;
};
export function level(score: number) {
  return 1 + Math.floor(score / 600);
}
export function palette(score: number) {
  return Math.min(6, 4 + Math.floor((level(score) - 1) / 2));
}
function draw(score = 0) {
  return Math.floor(Math.random() * palette(score));
}
export function start(): Game {
  return {
    echo: 0,
    vision: false,
    columns: Array.from({ length: WIDTH }, () => []),
    current: draw(),
    next: draw(),
    score: 0,
    moves: 0,
    bestChain: 0,
    cleared: 0,
  };
}
export function full(columns: Grid) {
  return columns.every((c) => c.length === HEIGHT);
}
export function matches(columns: Grid) {
  const hit = new Set<number>();
  columns.forEach((col, x) =>
    col.forEach((p, y) => {
      for (const [dx, dy] of [
        [1, 0],
        [0, 1],
        [1, 1],
        [1, -1],
      ]) {
        const q = columns[x + dx]?.[y + dy],
          r = columns[x + dx * 2]?.[y + dy * 2];
        if (q?.color === p.color && r?.color === p.color) {
          hit.add(p.id);
          hit.add(q.id);
          hit.add(r.id);
        }
      }
    }),
  );
  return hit;
}
export type Frame = { grid: Grid; hit: number[]; gain: number };
export function play(g: Game, x: number, preview = false) {
  if (!g.columns[x] || g.columns[x].length >= HEIGHT) return null;
  const moves = g.moves + 1;
  let grid = g.columns.map((c, i) =>
    i === x ? [...c, { id: moves, color: g.current }] : c,
  );
  const frames: Frame[] = [];
  let score = g.score,
    cleared = g.cleared;
  while (true) {
    const hit = matches(grid);
    const gain = hit.size * 10 * (frames.length + 1);
    frames.push({ grid, hit: [...hit], gain });
    if (!hit.size) break;
    score += gain;
    cleared += hit.size;
    grid = grid.map((c) => c.filter((p) => !hit.has(p.id)));
  }
  return {
    frames,
    game: {
      echo: Math.min(3, g.echo + Number(score > g.score)),
      vision: false,
      columns: grid,
      current: g.next,
      next: preview ? 0 : draw(score),
      score,
      moves,
      cleared,
      bestChain: Math.max(g.bestChain, frames.length - 1),
    },
  };
}
export function valid(g: Game) {
  const nat = (n: number) => Number.isSafeInteger(n) && n >= 0;
  const color = (n: number) => nat(n) && n < 6;
  return (
    !!g &&
    nat(g.echo) &&
    g.echo <= 3 &&
    typeof g.vision === "boolean" &&
    [g.score, g.cleared, g.moves, g.bestChain].every(nat) &&
    color(g.current) &&
    color(g.next) &&
    Array.isArray(g.columns) &&
    g.columns.length === WIDTH &&
    g.columns.every(
      (c) =>
        Array.isArray(c) &&
        c.length <= HEIGHT &&
        c.every((p) => p && nat(p.id) && p.id <= g.moves && color(p.color)),
    ) &&
    new Set(g.columns.flat().map((p) => p.id)).size ===
      g.columns.flat().length &&
    g.cleared + g.columns.flat().length === g.moves &&
    !matches(g.columns).size
  );
}
export function echo(g: Game): Game {
  if ((g.echo !== 3 && !g.vision) || full(g.columns)) return g;
  return { ...g, current: g.next, next: g.current, echo: 0, vision: true };
}
export function forecasts(g: Game) {
  return g.columns.map((_, x) => {
    const a = play(g, x, true);
    return a ? a.game.score - g.score : null;
  });
}
