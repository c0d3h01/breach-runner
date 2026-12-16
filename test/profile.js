const test = require('node:test');
const assert = require('node:assert/strict');
global.window = global;
require('../src/main/assets/game/score.js');
require('../src/main/assets/game/profile.js');

const cases = [
  { id: 'training', qs: [] },
  { id: 'first', qs: [] },
];

test('older saves keep their progress and receive missing loadout defaults', () => {
  const profile = Profile.load({ load: () => JSON.stringify({ done: { training: { stars: 2 } }, unit: 1 }) });
  assert.equal(profile.tint, Profile.robots[1].tint);
  assert.equal(profile.done.training.stars, 2);
  assert.equal(Profile.nextMission(cases, profile.done), 1);
});

test('training skips triage and replays keep the best result', () => {
  const profile = Profile.load({ load: () => '{}' });
  const run = { missed: new Set(), deaths: 0, time: 10, collected: 0, chips: [] };
  Profile.complete(profile, cases[0], run, null);
  assert.equal(profile.triage.total, 0);
  const first = Profile.complete(profile, cases[1], run, true);
  Profile.complete(profile, cases[1], run, false);
  assert.deepEqual(profile.triage, { right: 1, total: 2 });
  assert.equal(profile.done.first.points, first.points);
  assert.equal(Profile.nextMission(cases, profile.done), 1);
});
