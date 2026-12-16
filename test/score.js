const test = require('node:test');
const assert = require('node:assert/strict');
global.window = {};
require('../src/main/assets/game/score.js');
const score = window.scoreRun;

test('a replay keeps each personal best and survival never goes negative', () => {
  const run = { collected: 2, chips: [{}, {}], missed: new Set(), deaths: 0, time: 30 };
  const first = score(run, 2, true);
  assert.equal(first.points, 1650);
  assert.equal(first.stars, 3);

  run.missed.add(0);
  const replay = score({ ...run, collected: 1, deaths: 8, time: 25 }, 2, false, first.best);
  assert.equal(replay.points, 725);
  assert.equal(replay.stars, 1);
  assert.deepEqual({ ...replay.best }, { ...first.best, time: 25 });
});
