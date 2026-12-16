const assert = require('node:assert/strict');
const test = require('node:test');
global.window = {};
require('../src/main/assets/game/engine.js');
const { create, step, answer } = window.Engine;

test('same level and simulation across display refresh rates', () => {
  function simulate(hz) {
    const s = create(83, 3);
    for (let i = 0; i < hz; i++) step(s, { right: true, jump: i >= hz / 2 }, 1 / hz);
    return [s.platforms, s.hazards, s.p, s.time];
  }
  assert.deepEqual(simulate(30), simulate(120));
  assert.deepEqual(simulate(60), simulate(120));
});

test('dash is directional and cannot repeat during cooldown', () => {
  const s = create(1, 2);
  step(s, { right: true, dash: true }, 0.1);
  assert.ok(s.p.x > 100);
  assert.deepEqual(s.events, ['dash', 'chip']);
  step(s, {}, 0.1);
  step(s, { dash: true }, 0.1);
  assert.equal(s.p.dash, 0);
  assert.ok(s.p.cooldown > 0);
});

test('terminal freezes time, rejects wrong answers and saves checkpoint', () => {
  const s = create(0, 2);
  s.p.x = s.gates[0].x - s.p.w;
  step(s, {}, 1 / 60);
  assert.equal(s.pending, 0);
  answer(s, false);
  assert.equal(s.wrong, 1);
  assert.equal(s.gates[0].open, false);
  const time = s.time;
  step(s, { right: true }, 0.1);
  assert.equal(s.time, time);
  answer(s, true);
  assert.equal(s.pending, null);
  assert.ok(s.gates[0].open);
  s.p.x = s.hazards[0].x;
  step(s, {}, 1 / 60);
  assert.equal(s.deaths, 1);
  assert.ok(s.p.x > s.gates[0].x);
  assert.equal(s.p.x, s.checkpoint);
});

test('falling restores the player without duplicating evidence', () => {
  const s = create(0, 2);
  for (let i = 0; i < 120; i++) {
    step(s, { right: true }, 1 / 60);
    if (s.deaths) break;
  }
  assert.equal(s.deaths, 1);
  assert.equal(s.collected, 1);
  for (let i = 0; i < 28; i++) step(s, { right: true }, 1 / 60);
  assert.equal(s.collected, 1);
});
