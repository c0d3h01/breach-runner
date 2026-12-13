// Breach Runner: physics effects powered by Matter.js (MIT).
// The game rules run in sim.js so they stay the same on every phone and in the test bot.
// This layer adds real rigid-body physics on top for everything you see move: robot parts when
// Patch is hit, tumbling crates and floor chunks, gate bars, squashed bugs, crusher rubble,
// pushable props and Patch's flowing scarf. It reads the game state and never changes it.
(function () {
  'use strict';
  const M = window.Matter;
  if (!M) { window.FX = null; return; }
  const { Engine, Bodies, Body, Composite, Constraint } = M;
  const T = 16;
  const CAT = { TERRAIN: 1, DEBRIS: 2, PROP: 4, PLAYER: 8 };
  const MAX_DEBRIS = 70;

  let engine = null, curL = null, curS = null;
  let tileBodies = new Map();      // tile index -> static body for tiles that can disappear
  let removed = new Set();         // tile indexes whose body is currently removed
  let debris = [], props = [], player = null, scarf = [];
  let seen = { gates: new Set(), bugs: new Set(), slams: new Map() };
  const orig = (L, x, y) => (x < 0 || y < 0 || x >= L.W || y >= L.H ? '#' : L.tiles[y * L.W + x]);

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function add(b) { Composite.add(engine.world, b); return b; }
  function remove(b) { Composite.remove(engine.world, b); }

  function buildTerrain(L) {
    const solid = (c) => c === '#' || c === 'B';
    for (let y = 0; y < L.H; y++) {
      let x = 0;
      while (x < L.W) {
        const c = orig(L, x, y);
        if (solid(c)) {
          let x2 = x; while (x2 + 1 < L.W && solid(orig(L, x2 + 1, y))) x2++;
          const w = (x2 - x + 1) * T;
          add(Bodies.rectangle(x * T + w / 2, y * T + T / 2, w, T, { isStatic: true, friction: 0.8, collisionFilter: { category: CAT.TERRAIN } }));
          x = x2 + 1;
        } else {
          const i = y * L.W + x;
          if (c === 'x' || c === 'f') tileBodies.set(i, add(Bodies.rectangle(x * T + T / 2, y * T + T / 2, T, T, { isStatic: true, friction: 0.8, collisionFilter: { category: CAT.TERRAIN } })));
          else if (c === '-') add(Bodies.rectangle(x * T + T / 2, y * T + 1.5, T, 3, { isStatic: true, friction: 0.8, collisionFilter: { category: CAT.TERRAIN } }));
          x++;
        }
      }
    }
  }

  function buildProps(L) {
    // A few loose crates and barrels on long flat stretches, away from terminals, gates and the exit.
    const busy = L.ents.filter((e) => ['term', 'gate', 'exit', 'kill', 'spring', 'crusher', 'saw', 'plat'].includes(e.t)).map((e) => e.x);
    let last = -99;
    for (let x = 14; x < L.W - 14; x++) {
      if (x - last < 18) continue;
      let g = 0; while (g < L.H && orig(L, x, g) !== '#') g++;
      if (g >= L.H || g < 2) continue;
      let flat = true;
      for (let k = -2; k <= 3; k++) if (orig(L, x + k, g) !== '#' || orig(L, x + k, g - 1) !== '.') flat = false;
      if (!flat || busy.some((bx) => Math.abs(bx - x * T) < 64)) continue;
      const h = Math.sin(x * 12.9898 + L.W) * 43758.5453; const r = h - Math.floor(h);
      if (r > 0.55) continue;
      last = x;
      const kind = r < 0.25 ? 'barrel' : 'crate';
      const opts = { friction: 0.5, frictionAir: 0.01, restitution: 0.15, density: 0.0015, collisionFilter: { category: CAT.PROP, mask: CAT.TERRAIN | CAT.PROP | CAT.PLAYER | CAT.DEBRIS } };
      const b = kind === 'barrel' ? Bodies.circle(x * T + 8, g * T - 5, 5, opts) : Bodies.rectangle(x * T + 8, g * T - 5, 10, 10, opts);
      b.fx = { kind, life: Infinity, size: 10 };
      props.push(add(b));
      if (kind === 'crate' && r < 0.4) {   // a small stack now and then
        const b2 = Bodies.rectangle(x * T + 9, g * T - 15, 8, 8, opts); b2.fx = { kind: 'crate', life: Infinity, size: 8 }; props.push(add(b2));
      }
    }
  }

  function buildScarf() {
    scarf = [];
    for (let i = 0; i < 6; i++) {
      const b = Bodies.circle(0, 0, 1, { frictionAir: 0.12, density: 0.0004, collisionFilter: { mask: 0 } });
      add(b); scarf.push(b);
      if (i > 0) add(Constraint.create({ bodyA: scarf[i - 1], bodyB: b, length: 2.2, stiffness: 1, damping: 0.05 }));
    }
  }

  function reset(L) {
    engine = Engine.create({ gravity: { x: 0, y: 1 }, positionIterations: 4, velocityIterations: 3, enableSleeping: false });
    curL = L; curS = null; tileBodies = new Map(); removed = new Set(); debris = []; props = []; scarf = [];
    seen = { gates: new Set(), bugs: new Set(), slams: new Map() };
    buildTerrain(L);
    buildProps(L);
    player = add(Bodies.rectangle(-500, -500, 10, 14, { isStatic: true, collisionFilter: { category: CAT.PLAYER, mask: CAT.PROP | CAT.DEBRIS } }));
    buildScarf();
    scarfPlaced = false;
  }
  let scarfPlaced = false;

  // ---------- spawning ----------
  function piece(x, y, w, h, color, opts) {
    if (debris.length >= MAX_DEBRIS) { remove(debris[0]); debris.shift(); }
    const b = Bodies.rectangle(x, y, w, h, { friction: 0.6, frictionAir: 0.012, restitution: 0.3, density: 0.002, collisionFilter: { category: CAT.DEBRIS, mask: CAT.TERRAIN | CAT.PROP | CAT.DEBRIS | CAT.PLAYER } });
    b.fx = Object.assign({ w, h, c: color, life: 2.6, max: 2.6 }, opts || {});
    Body.setVelocity(b, { x: rnd(-2, 2), y: rnd(-4, -1.5) });
    Body.setAngularVelocity(b, rnd(-0.35, 0.35));
    debris.push(add(b));
    return b;
  }
  function kick(b, vx, vy) { Body.setVelocity(b, { x: vx, y: vy }); }

  const FX = {
    // Robot breaks apart when hit. Parts carry the hit direction.
    shatter(p, why) {
      const cx = p.x + 5, cy = p.y + 7, dir = why === 'chase' ? 1 : -p.face || -1;
      const parts = [
        [0, -4, 10, 7, '#e2e8f0', { visor: 1 }], [0, 2, 10, 6, '#14b8a6'], [-2, 6, 3, 3, '#1e293b'], [3, 6, 3, 3, '#1e293b'],
        [-3, -8, 2, 3, '#ff7a1a'], [4, 1, 3, 2, '#facc15'], [0, 0, 5, 2, '#ff7a1a'],
      ];
      for (const [dx, dy, w, h, c, o] of parts) {
        const b = piece(cx + dx, cy + dy, w, h, c, Object.assign({ life: 2.2, max: 2.2 }, o || {}));
        kick(b, dir * rnd(0.6, 3) + rnd(-1.4, 1.4), rnd(-6.5, -3));
        Body.setAngularVelocity(b, rnd(-0.5, 0.5));
      }
    },
    burstBlocks(x, y, n, colors, size, power) {
      for (let i = 0; i < n; i++) {
        const s = size || rnd(2, 4);
        const b = piece(x + rnd(-6, 6), y + rnd(-4, 4), s, s, colors[i % colors.length], { life: rnd(1.4, 2.4), max: 2.4 });
        kick(b, rnd(-2.2, 2.2) * (power || 1), rnd(-4.5, -1.5) * (power || 1));
      }
    },

    // ---------- per step ----------
    step(L, s) {
      if (L !== curL) reset(L);
      if (s !== curS) { curS = s; seen.gates = new Set(Object.keys(s.answered).map(Number)); seen.bugs = new Set(); seen.slams = new Map(); }
      const p = s.p;
      // player as a moving wall that shoves props and debris around
      if (p.dead) Body.setPosition(player, { x: -500, y: -500 });
      else Body.setPosition(player, { x: p.x + 5, y: p.y + 7 }, true);

      // tiles that broke or came back
      for (const [i, b] of tileBodies) {
        const gone = s.mod[i] === '.';
        if (gone && !removed.has(i)) {
          removed.add(i); remove(b);
          const x = (i % L.W) * T, y = Math.floor(i / L.W) * T;
          if (L.tiles[i] === 'f') {
            const c = piece(x + 8, y + 8, 15, 15, null, { crate: 1, life: 3, max: 3 });
            kick(c, rnd(-0.4, 0.4), 0.5); Body.setAngularVelocity(c, rnd(-0.12, 0.12));
          } else {
            for (let k = 0; k < 4; k++) { const c = piece(x + 4 + (k % 2) * 8, y + 4 + (k >> 1) * 8, 7, 7, null, { ground: 1, life: 2.5, max: 2.5 }); kick(c, rnd(-1, 1), rnd(-1, 0.5)); }
          }
        } else if (!gone && removed.has(i)) { removed.delete(i); add(b); }
      }

      for (const e of s.ents) {
        if (e.t === 'gate' && s.answered[e.q] && !seen.gates.has(e.q)) {
          seen.gates.add(e.q);
          for (let k = 0; k < 9; k++) {
            const b = piece(e.x + 5, e.h - 6 - k * 8, 8, 7, k % 2 ? '#ff2d55' : '#ff5a1f', { life: 2.4, max: 2.4, glow: 1 });
            kick(b, rnd(0.5, 3), rnd(-3, 0));
          }
        } else if ((e.t === 'bug' || e.t === 'dormant') && !e.alive && e.dt > 0 && !seen.bugs.has(e)) {
          seen.bugs.add(e);
          FX.burstBlocks(e.x + 6, e.y + 5, 6, [e.t === 'bug' ? '#ef4444' : '#f97316', '#111', '#fff'], 3, 0.9);
        } else if (e.t === 'crusher') {
          const was = seen.slams.get(e) || 0;
          if (e.st === 3 && was !== 3) FX.burstBlocks(e.x + 8, e.y + 14, 8, ['#94a3b8', '#64748b', '#cbd5e1'], 2.5, 1.1);
          seen.slams.set(e, e.st);
        }
      }

      // scarf hangs from Patch's neck
      if (!p.dead) {
        const ax = p.x + 5 - 5 * p.face, ay = p.y + 5;
        if (scarfPlaced && Math.hypot(scarf[1].position.x - ax, scarf[1].position.y - ay) > 20) scarfPlaced = false;
        if (!scarfPlaced) { scarf.forEach((b, i) => Body.setPosition(b, { x: ax - p.face * i * 2.2, y: ay })); scarfPlaced = true; }
        Body.setPosition(scarf[0], { x: ax, y: ay }); Body.setVelocity(scarf[0], { x: p.vx / 60, y: p.vy / 60 });
        // a little breeze so it flutters even when standing
        for (let i = 2; i < scarf.length; i++) {
          const m = scarf[i].mass * 0.001;   // forces as a fraction of the scarf's own weight
          Body.applyForce(scarf[i], scarf[i].position, { x: -p.face * m * 0.22 * (1 + Math.sin(s.t * 7 + i * 0.9)), y: -m * 0.1 * Math.sin(s.t * 5 + i) });
        }
      } else scarfPlaced = false;

      Engine.update(engine, 1000 / 60);

      // age out debris
      const dt = 1 / 60;
      for (let i = debris.length - 1; i >= 0; i--) {
        const b = debris[i];
        b.fx.life -= dt;
        if (b.fx.life <= 0 || b.position.y > L.H * T + 60) { remove(b); debris.splice(i, 1); }
      }
      for (const b of props) if (b.position.y > L.H * T + 80 && b.fx.life === Infinity) { b.fx.life = 0; remove(b); }
    },

    // ---------- drawing ----------
    drawScarf(ctx, p) {
      if (p.dead || !scarfPlaced) return;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#c2410c'; ctx.lineWidth = 2.6; ctx.beginPath();
      scarf.forEach((b, i) => { if (i) ctx.lineTo(b.position.x, b.position.y + 0.4); else ctx.moveTo(b.position.x, b.position.y + 0.4); }); ctx.stroke();
      ctx.strokeStyle = '#ff7a1a'; ctx.lineWidth = 1.8; ctx.beginPath();
      scarf.forEach((b, i) => { if (i) ctx.lineTo(b.position.x, b.position.y); else ctx.moveTo(b.position.x, b.position.y); }); ctx.stroke();
      const tip = scarf[scarf.length - 1].position; ctx.fillStyle = '#fdba74'; ctx.fillRect(tip.x - 1, tip.y - 1, 2, 2);
      ctx.lineCap = 'butt';
    },
    draw(ctx, th, R, cam, vw) {
      const vis = (b) => b.position.x > cam - 40 && b.position.x < cam + vw + 40;
      for (const b of props) {
        if (b.fx.life <= 0 || !vis(b)) continue;
        ctx.save(); ctx.translate(b.position.x, b.position.y); ctx.rotate(b.angle);
        if (b.fx.kind === 'barrel') {
          ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, 7); ctx.fill();
          ctx.fillStyle = '#78350f'; ctx.fillRect(-5, -1, 10, 2); ctx.fillStyle = '#fbbf24'; ctx.fillRect(-1, -5, 2, 3);
          ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(-1.5, -1.5, 2, 0, 7); ctx.fill();
        } else {
          const w = b.fx.size, h = w;
          ctx.fillStyle = '#7c5a36'; ctx.fillRect(-w / 2, -h / 2, w, h);
          ctx.fillStyle = '#a07445'; ctx.fillRect(-w / 2 + 1, -h / 2 + 1, w - 2, 2); ctx.fillRect(-w / 2 + 1, h / 2 - 3, w - 2, 2);
          ctx.fillStyle = '#3b2615'; ctx.fillRect(-1, -h / 2 + 3, 2, h - 6);
          ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1; ctx.strokeRect(-w / 2 + 0.5, -h / 2 + 0.5, w - 1, h - 1);
        }
        ctx.restore();
      }
      for (const b of debris) {
        if (!vis(b)) continue;
        const f = b.fx;
        ctx.save(); ctx.translate(b.position.x, b.position.y); ctx.rotate(b.angle);
        ctx.globalAlpha = Math.min(1, f.life / 0.6);
        if (f.crate) R.crate(ctx, -8, -8, th);
        else if (f.ground) { ctx.fillStyle = th.g; ctx.fillRect(-3.5, -3.5, 7, 7); ctx.fillStyle = th.top; ctx.fillRect(-3.5, -3.5, 7, 2); }
        else {
          if (f.glow) { ctx.globalAlpha *= 0.35; ctx.fillStyle = f.c; ctx.fillRect(-f.w / 2 - 2, -f.h / 2 - 2, f.w + 4, f.h + 4); ctx.globalAlpha = Math.min(1, f.life / 0.6); }
          ctx.fillStyle = f.c; ctx.fillRect(-f.w / 2, -f.h / 2, f.w, f.h);
          ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(-f.w / 2, f.h / 2 - 1, f.w, 1);
          ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(-f.w / 2, -f.h / 2, Math.max(1, f.w - 2), 1);
          if (f.visor) { ctx.fillStyle = '#0f172a'; ctx.fillRect(-2, -1.5, 6, 3); ctx.fillStyle = '#5eead4'; ctx.fillRect(0, -0.5, 1, 1); ctx.fillRect(2, -0.5, 1, 1); }
        }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
    get count() { return debris.length; },
    reset,
  };
  window.FX = FX;
})();
