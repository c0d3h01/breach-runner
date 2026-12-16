// Solve the entire campaign with ordinary inputs and no dash or respawns.
const assert = require('node:assert/strict');
global.window = {};
require('../src/main/assets/game/engine.js');
require('../src/main/assets/data/cases.js');
const { Engine, CASES } = window;
assert.equal(CASES.length, 130);
for (const [id, c] of CASES.entries()) {
  const s = Engine.create(id, c.qs.length);
  const obstacles = [
    ...s.platforms.filter((b) => b.y === 292 && b.x + b.w < s.width).map((b) => b.x + b.w),
    ...s.hazards.map((h) => h.x),
  ].sort((a, b) => a - b);
  let next = 0,
    answered = 0,
    jump = false;
  while (!s.won && s.time < 90 && !s.deaths) {
    if (s.p.ground) {
      jump = obstacles[next] - s.p.x <= 62;
      if (jump) next++;
    }
    Engine.step(s, { right: true, jump }, 1 / 60);
    if (s.pending !== null) {
      assert.equal(s.pending, answered++);
      Engine.answer(s, true);
    }
  }
  assert.ok(s.won, c.id);
  assert.equal(answered, c.qs.length);
  assert.equal(s.collected, s.chips.length, c.id);
}
console.log('Completed all ' + CASES.length + ' cases with full evidence and no deaths.');
