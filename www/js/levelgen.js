// Breach Runner: turns the extra case studies into playable levels.
// Each level is built from the case's own mechanics, with a seeded random mix so every level is different
// but always the same for the same case. The node bot builds levels the same way, so every one is tested.
(function () {
  'use strict';
  const MORE = window.MORE_CASES || [];
  const TIERS = { E: 'Easy', M: 'Medium', A: 'Advanced', X: 'Expert' };
  const LV = { E: 0, M: 1, A: 2, X: 3 };

  function rng(seed) {
    let h = 2166136261;
    for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // Snippets get harder with the level L (0 easy .. 3 expert).
  const SN = {
    gap: (L) => [['flat', 3], ['gap', L >= 2 ? 3 : 2], ['flat', 2], ['gap', L >= 1 ? 3 : 2], ['flat', 3]],
    steps: (L) => [['flat', 2], ['up', 2], ['flat', 3], ['up', 2], ['flat', 2], ['gap', L >= 2 ? 2 : 1], ['flat', 2], ['down', 4], ['flat', 3]],
    spikes: (L) => [['flat', 3], ['spikes', 2 + (L >= 2 ? 1 : 0)], ['flat', 3], ['spikes', 3], ['flat', 3]],
    hidden: (L) => [['flat', 3], ['hidden', 1], ['flat', 2], ['hidden', 1], ['flat', 2], ...(L >= 2 ? [['hidden', 1], ['flat', 2]] : []), ['flat', 2]],
    fake: (L) => [['flat', 3], ['fake', 2], ['flat', 3], ['gap', 2], ['flat', 2], ['fake', 1], ['flat', 3]],
    fall: (L) => [['flat', 3], ['fall', 3], ['flat', 2], ['fall', L >= 2 ? 4 : 3], ['flat', 3]],
    ledge: (L) => [['flat', 2], ['ledge', 3, { dy: 2 }], ['flat', 2], ['ledge', 4, { dy: 3 }], ['flat', 3]],
    block: (L) => [['flat', 3], ['block', 4, { dy: 3 }], ['spikes', 2], ['flat', 4]],
    hooks: (L) => [['flat', 9, { hooks: L >= 2 ? [2, 4, 6, 8] : [2, 5, 7] }], ['gap', 2], ['flat', 3]],
    bugs: (L) => [['flat', 9, { bugs: L >= 2 ? [3, 6, 8] : [4, 7] }], ['gap', 2], ['flat', 3]],
    dormant: (L) => [['flat', 9, { dormant: L >= 2 ? [2, 5, 7] : [3, 6] }], ['spikes', 1], ['flat', 3]],
    lasers: (L) => [['flat', 9, { lasers: [[2, 2.0 - L * 0.15, 0], [6, 2.0 - L * 0.15, 0.5]] }], ['flat', 2]],
    plat: (L) => [['flat', 2], ['plat', 9, { per: 3.4 - L * 0.2 }], ['flat', 3]],
    spring: (L) => [['flat', 2], ['spring'], ['up', 5], ['flat', 4], ['down', 5], ['flat', 3]],
    drops: (L) => [['flat', 10, { drops: [0, 9, 0.6 - L * 0.05] }], ['flat', 2]],
    saw: (L) => [['flat', 2], ['flat', 9, { saws: L >= 2 ? [[1, 3, 55 + L * 8], [5, 3, 50 + L * 8]] : [[2, 5, 45 + L * 8]] }], ['flat', 2]],
    crush: (L) => [['flat', 2], ['flat', 8, { crush: L >= 2 ? [1, 4] : [2] }], ['flat', 3]],
  };
  // In a chase the player can't stop, so only snippets you can run straight through are used there.
  const CHASE_OK = ['gap', 'steps', 'spikes', 'hidden', 'fake', 'fall', 'spring'];
  const EXTRA = ['gap', 'steps', 'spikes', 'saw', 'crush', 'hidden', 'fall'];
  const COUNT = { E: 6, M: 8, A: 10, X: 12 };
  const HINT = {
    hooks: 'Phishing hooks drop when you pass under them. Keep moving.',
    bugs: 'Malware bugs crawl the floor. Jump on them or jump over them.',
    dormant: 'Grey bugs are asleep. They wake up after you pass.',
    lasers: 'Inspection lasers switch on and off. Cross while they flicker off.',
    drops: 'Requests rain from the sky. Watch the shadows and dodge.',
    fake: 'Some floors are fake. Watch for the tiny crack.',
    fall: 'Crumbling floors drop soon after you land. Keep moving.',
    hidden: 'Some spikes hide until you step near. Expect surprises.',
    saw: 'Saw blades roll back and forth. Time your jump over them.',
    crush: 'Crushers slam down when you get close. Dash under them fast.',
    spring: 'Springs launch you high. Watch where you land.',
    plat: 'Ride the moving platforms across.',
    gap: 'Wide gaps ahead. Hold jump to go further.',
    steps: 'Climb the steps and mind the drop.',
    spikes: 'Spikes everywhere. Pick your jumps carefully.',
    ledge: 'Thin ledges hang over the void.',
    chase: 'The attack spreads behind you. Outrun it and reach the stop switch.',
  };

  function levelFor(c) {
    const r = rng(c.id);
    const L = LV[c.tier];
    const pick = (a) => a[Math.floor(r() * a.length)];
    const mechs = c.mech.map((m) => m.split(':')[0]);
    const chaseM = c.mech.find((m) => m.startsWith('chase'));
    const base = mechs.filter((m) => m !== 'chase');
    const n = COUNT[c.tier];
    // Mostly the case's own mechanics, with a few general ones mixed in.
    const seq = [];
    for (let i = 0; i < n; i++) seq.push(i % 3 === 2 && L >= 1 ? pick(EXTRA) : base[(i + Math.floor(r() * 2)) % base.length]);
    const ops = [['flat', 8, { start: 2 }], ['flat', 5, { chips: [[2, 2]] }]];
    const third = Math.ceil(n / 3);
    let i = 0;
    for (; i < third; i++) ops.push(...SN[seq[i]](L));
    ops.push(['term', 0]);
    if (chaseM) {
      ops.push(['flat', 3, { chase: { speed: 72 + L * 3, gap: 170 } }]);
      for (let k = 0; k < 3; k++) ops.push(...SN[pick(CHASE_OK)](Math.min(L, 1)));
      ops.push(['flat', 4, { chips: [[2, 2]] }]);
      ops.push(['flat', 6, { kill: [3, 1] }]);
    } else {
      for (; i < third * 2 && i < n; i++) ops.push(...SN[seq[i]](L));
      ops.push(['flat', 5, { chips: [[2, 2]] }]);
    }
    ops.push(['term', 1]);
    for (; i < n; i++) ops.push(...SN[seq[i]](L));
    ops.push(['flat', 5, { chips: [[2, 2]] }]);
    ops.push(['flat', 3]);
    ops.push(L >= 2 && r() < 0.45 ? ['exit', 1, { run: 8 }] : ['exit']);
    return ops;
  }

  const out = MORE.map((c) => ({
    id: c.id, title: c.title, org: c.org, year: c.year, tier: TIERS[c.tier], theme: c.theme,
    attack: c.attack, kill: (c.mech.find((m) => m.startsWith('chase')) || '').split(':')[1] || '',
    brief: c.brief,
    hint: HINT[c.mech.find((m) => m.startsWith('chase')) ? 'chase' : c.mech[0].split(':')[0]] || '',
    qs: c.qs.map(([q, a, b, d, e, why]) => ({ q, o: [a, b, d, e], a: 0, why })),
    lessons: c.lessons,
    ops: levelFor(c),
    more: true,
  }));
  const order = ['Training', 'Easy', 'Medium', 'Advanced', 'Expert'];
  const all = window.CASES.concat(out);
  window.CASES = order.flatMap((t) => all.filter((c) => c.tier === t));
  window.LEVELGEN = { levelFor, SN };
})();
