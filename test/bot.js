// Beam-search bot: proves every level can be finished with the real physics.
// usage: node bot.js [caseIndex]
const fs = require('fs');
const path = require('path');
global.window = global;
const Sim = require('../www/js/sim.js');
for (const f of ['cases.js', 'cases_more1.js', 'cases_more2.js', 'levelgen.js']) eval(fs.readFileSync(path.join(__dirname, '../www/js/', f), 'utf8'));
const CASES = global.CASES;

const ACTS = [
  { right: 1, jump: 0 }, { right: 1, jump: 1 }, { jump: 0 }, { jump: 1 }, { left: 1, jump: 0 }, { left: 1, jump: 1 },
];
const FR = 5;

function solve(L, maxSec, beam) {
  let states = [{ s: Sim.newRun(L), path: [] }];
  const maxSteps = Math.ceil(maxSec * 60 / FR);
  let best = 0;
  for (let k = 0; k < maxSteps; k++) {
    const next = new Map();
    for (const node of states) {
      for (let a = 0; a < ACTS.length; a++) {
        const s = Sim.clone(node.s);
        const inp = ACTS[a];
        let dead = false;
        for (let f = 0; f < FR; f++) {
          Sim.step(L, s, inp);
          s.ev.length = 0;
          if (s.pendingQ != null) Sim.answer(s, s.pendingQ);
          if (s.p.dead) { dead = true; break; }
          if (s.won) return { ok: true, t: s.time, path: node.path.concat(a) };
        }
        if (dead) continue;
        const p = s.p;
        const key = [Math.round(p.x / 5), Math.round(p.y / 5), Math.sign(Math.round(p.vy / 60)), p.onGround ? 1 : 0, Object.keys(s.answered).length].join(',');
        const score = p.x + Object.keys(s.answered).length * 40 + (s.flags.kill ? 400 : 0) - (p.onGround ? 0 : 2);
        const old = next.get(key);
        if (!old || old.score < score) next.set(key, { s, path: node.path.concat(a), score });
      }
    }
    const all = [...next.values()].sort((a, b) => b.score - a.score);
    const per = new Map(); states = [];
    for (const n of all) {
      const c = Math.floor(n.s.p.x / 16) + ':' + Object.keys(n.s.answered).length;
      const k = per.get(c) || 0;
      if (k >= 8) continue;
      per.set(c, k + 1); states.push(n);
      if (states.length >= beam) break;
    }
    if (!states.length) return { ok: false, why: 'all dead', best };
    best = Math.max(best, states[0].s.p.x);
  }
  return { ok: false, why: 'timeout', best };
}

const only = process.argv[2] != null ? [Number(process.argv[2])] : CASES.map((_, i) => i);
let fail = 0;
for (const i of only) {
  const c = CASES[i];
  const L = Sim.build(c.ops);
  const t0 = Date.now();
  const r = solve(L, 90, 160);
  const info = `W=${L.W} chips=${L.chips} terms=${L.terms} qs=${c.qs.length}`;
  if (r.ok) console.log(`OK   ${i} ${c.id.padEnd(11)} ${r.t.toFixed(1)}s  ${info}  (${Date.now() - t0}ms)`);
  else { fail++; console.log(`FAIL ${i} ${c.id.padEnd(11)} ${r.why} best x=${r.best.toFixed(0)} (col ${(r.best / 16).toFixed(1)}) ${info}`); }
  if (L.terms !== c.qs.length) { fail++; console.log('  term/question count mismatch'); }
}
process.exit(fail ? 1 : 0);
