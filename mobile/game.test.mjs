import test from "node:test";
import assert from "node:assert/strict";
import {
  echo,
  forecasts,
  start,
  full,
  matches,
  play,
  valid,
  level,
  palette,
} from "./src/game.ts";
function setup(cols, current = 0) {
  let moves = 0;
  const columns = start().columns;
  cols.forEach(
    (col, x) => (columns[x] = col.map((color) => ({ color, id: ++moves }))),
  );
  return { ...start(), columns, moves, current, next: 2 };
}
test("empilement et aperçu", () => {
  const g = setup([[1]]);
  const a = play(g, 0).game;
  assert.deepEqual(
    a.columns[0].map((p) => p.color),
    [1, 0],
  );
  assert.equal(a.current, 2);
  assert.equal(g.columns[0].length, 1);
  assert.equal(play(g, -1), null);
});
for (const [name, cols, count] of [
  ["vertical", [[1, 1, 1]], 3],
  ["horizontal long", [[0], [0], [0], [0], [0]], 5],
  ["diagonale montante", [[0], [2, 0], [3, 1, 0]], 3],
  ["diagonale descendante", [[3, 1, 0], [2, 0], [0]], 3],
  [
    "croix sans doublon",
    [
      [1, 0],
      [0, 0, 0],
      [1, 0],
    ],
    5,
  ],
  [
    "simultanés",
    [
      [1, 1, 1],
      [2, 2, 2],
    ],
    6,
  ],
]) {
  test(name, () => assert.equal(matches(setup(cols).columns).size, count));
}
test("gravité et combo x2", () => {
  const e = play(setup([[1], [0, 1], [0, 1], []]), 3);
  assert.deepEqual(
    e.frames.map((f) => f.gain),
    [30, 60, 0],
  );
  assert.equal(e.game.score, 90);
  assert.equal(e.game.bestChain, 2);
  assert.equal(e.game.columns.flat().length, 0);
});
test("grille pleine et placement refusé", () => {
  const g = setup(
    Array.from({ length: 6 }, (_, x) =>
      Array.from({ length: 8 }, (_, y) => (x + 2 * y) % 5),
    ),
  );
  assert.ok(full(g.columns));
  assert.ok(valid(g));
  assert.equal(play(g, 0), null);
  g.current = g.columns[5].pop().color;
  g.moves--;
  assert.ok(full(play(g, 5).game.columns));
});
test("dernier coup sauvé par une ligne", () => {
  const g = setup(
    Array.from({ length: 6 }, (_, x) =>
      Array.from({ length: 8 }, (_, y) => (x + 2 * y) % 5),
    ),
  );
  g.columns[5].pop();
  g.moves--;
  g.current = g.columns[5][6].color;
  g.columns[5][5].color = g.current;
  assert.ok(!full(play(g, 5).game.columns));
});
test("progression, intégrité des sauvegardes", () => {
  assert.deepEqual([0, 600, 1200, 2400].map(level), [1, 2, 3, 5]);
  assert.deepEqual([0, 600, 1200, 2400].map(palette), [4, 4, 5, 6]);
  assert.ok(!valid({ ...start(), columns: [] }));
  let g = start();
  for (let n = 0; n < 2000; n++) {
    if (full(g.columns)) g = start();
    const x = g.columns.findIndex((c) => c.length < 8);
    g = play(g, x).game;
    assert.ok(valid(JSON.parse(JSON.stringify(g))));
  }
});
test("Écho prédit un double combo sans modifier la grille", () => {
  const g = { ...setup([[1], [0, 1], [0, 1], []], 2), next: 0, echo: 3 };
  const e = echo(g);
  assert.equal(e.current, 0);
  assert.equal(e.next, 2);
  assert.equal(e.echo, 0);
  assert.equal(echo(e).current, g.current);
  assert.equal(echo(e).vision, true);
  assert.equal(forecasts(e)[3], 90);
  const a = play(e, 3).game;
  assert.equal(a.echo, 1);
  assert.equal(a.vision, false);
  assert.equal(a.score, 90);
  assert.equal(g.columns.flat().length, 5);
});
