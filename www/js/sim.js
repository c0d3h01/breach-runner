// Breach Runner: level builder and deterministic physics simulation.
// Pure data in, pure data out, so the same code runs in the game and in the node test bot.
(function (root) {
  'use strict';
  const T = 16, H = 17, DT = 1 / 60;
  const P = {
    GRAV: 1500, JUMPV: 430, JUMPCUT: 170, MAXVX: 125, ACC: 1500, AIRACC: 1100,
    FRICT: 1800, MAXFALL: 620, COYOTE: 0.085, BUFFER: 0.11, SPRINGV: 660, STOMP: 300,
  };

  // ---------- level builder ----------
  // ops: [name, n, opts]. Columns are built left to right; opts place entities by column offset.
  function build(ops) {
    const cols = [];
    const ents = [];
    let g = 13;               // row index of the ground's top surface
    let start = null;
    const col = (fn) => { const c = new Array(H).fill('.'); fn(c); cols.push(c); };
    const ground = (c, top) => { for (let r = top; r < H; r++) c[r] = '#'; };
    const X = (dx) => (cols.length + dx) * T;      // pixel x of column offset from cursor (before chunk)
    const wall = (n, top) => { for (let i = 0; i < n; i++) col((c) => ground(c, top)); };

    wall(2, 0);
    for (const op of ops) {
      const [name, n = 1, o = {}] = op;
      const c0 = cols.length;                       // first column of this chunk
      const gAt = g;
      switch (name) {
        case 'flat': for (let i = 0; i < n; i++) col((c) => ground(c, g)); break;
        case 'gap': for (let i = 0; i < n; i++) col(() => {}); break;
        case 'up': g -= n; break;
        case 'down': g += n; break;
        case 'spikes': for (let i = 0; i < n; i++) col((c) => { ground(c, g); c[g - 1] = '^'; }); break;
        case 'hidden': for (let i = 0; i < n; i++) col((c) => { ground(c, g); c[g - 1] = 'h'; }); break;
        case 'fake': for (let i = 0; i < n; i++) col((c) => { for (let r = g; r < H; r++) c[r] = 'x'; }); break;
        case 'fall': for (let i = 0; i < n; i++) col((c) => { c[g] = 'f'; }); break;
        case 'ledge': for (let i = 0; i < n; i++) col((c) => { c[g - (o.dy || 2)] = '-'; }); break;
        case 'block': for (let i = 0; i < n; i++) col((c) => { ground(c, g); c[g - (o.dy || 3)] = 'B'; }); break;
        case 'plat': {
          for (let i = 0; i < n; i++) col(() => {});
          const w = 3 * T;
          ents.push({ t: 'plat', ax: c0 * T, bx: (c0 + n - 3) * T, ay: (g - (o.dy || 0)) * T, by: (g - (o.dy || 0) - (o.rise || 0)) * T,
            w, h: 6, per: o.per || 3.2, ph: o.ph || 0, x: c0 * T, y: (g - (o.dy || 0)) * T, dx: 0, dy: 0 });
          break;
        }
        case 'spring': col((c) => ground(c, g)); ents.push({ t: 'spring', x: c0 * T + 1, y: g * T - 6, w: 14, h: 6, k: 0 }); break;
        case 'term': {
          for (let i = 0; i < 5; i++) col((c) => ground(c, g));
          ents.push({ t: 'term', q: n, x: (c0 + 1) * T, y: g * T - 22, w: 14, h: 22 });
          ents.push({ t: 'gate', q: n, x: (c0 + 4) * T + 3, y: 0, w: 10, h: g * T });
          break;
        }
        case 'exit': {
          const run = o.run || 0;
          for (let i = 0; i < 6 + run; i++) col((c) => ground(c, g));
          ents.push({ t: 'exit', x: (c0 + 2) * T, y: g * T - 28, w: 18, h: 28, run: run ? (c0 + 2 + run) * T : 0, moving: 0 });
          wall(3, 0);
          break;
        }
        default: throw new Error('unknown op ' + name);
      }
      if (o.start != null) start = { x: (c0 + o.start) * T + 3, y: gAt * T - 14 };
      for (const [dx, dy = 1] of o.chips || []) ents.push({ t: 'chip', x: (c0 + dx) * T + 4, y: (gAt - dy) * T + 4, w: 8, h: 8 });
      for (const [dx, dy = 1] of o.fakechips || []) ents.push({ t: 'fakechip', x: (c0 + dx) * T + 4, y: (gAt - dy) * T + 4, w: 8, h: 8 });
      for (const dx of o.bugs || []) ents.push({ t: 'bug', x: (c0 + dx) * T + 2, y: gAt * T - 10, w: 12, h: 10, vx: -34, alive: 1 });
      for (const dx of o.dormant || []) ents.push({ t: 'dormant', x: (c0 + dx) * T + 2, y: gAt * T - 10, w: 12, h: 10, vx: 0, awake: 0, wt: 0, alive: 1 });
      for (const [dx, row = 6] of (o.hooks || []).map((v) => (Array.isArray(v) ? v : [v]))) ents.push({ t: 'hook', x: (c0 + dx) * T + 3, y: row * T, y0: row * T, w: 10, h: 10, vy: 0, st: 0 });
      for (const [dx, per = 2.4, ph = 0] of o.lasers || []) {
        let top = 0;
        ents.push({ t: 'laser', x: (c0 + dx) * T + 6, y: top, w: 4, h: gAt * T, per, ph });
      }
      for (const [dx, range = 4, sp = 50] of o.saws || []) ents.push({ t: 'saw', x: (c0 + dx) * T + 2, y: gAt * T - 12, w: 12, h: 12, ax: (c0 + dx) * T + 2, bx: (c0 + dx + range) * T + 2, vx: sp, rot: 0 });
      for (const dx of o.crush || []) ents.push({ t: 'crusher', x: (c0 + dx) * T, y: (gAt - 7) * T, y0: (gAt - 7) * T, yb: gAt * T - 16, w: 16, h: 16, st: 0, tm: 0, vy: 0 });
      if (o.drops) ents.push({ t: 'spawner', a: c0 + o.drops[0], b: c0 + o.drops[1], every: o.drops[2] || 0.55, acc: 0, k: 0 });
      if (o.chase) ents.push({ t: 'chase', trig: c0 * T, speed: o.chase.speed || 80, x: -9999, on: 0, gap: o.chase.gap || 200 });
      if (o.kill) ents.push({ t: 'kill', x: (c0 + o.kill[0]) * T + 2, y: (gAt - (o.kill[1] || 1)) * T + 2, w: 12, h: 12 });
    }
    const W = cols.length;
    const tiles = new Array(W * H);
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) tiles[y * W + x] = cols[x][y];
    // laser bottoms: stop at the first solid tile below
    for (const e of ents) if (e.t === 'laser') {
      const tx = Math.floor((e.x + 2) / T);
      let r = 0; while (r < H && !'#Bf'.includes(tiles[r * W + tx])) r++;
      e.h = r * T;
    }
    let id = 0; for (const e of ents) e.id = id++;
    const hidden = [];
    tiles.forEach((c, i) => { if (c === 'h') hidden.push(i); });
    if (!start) start = { x: 3 * T + 3, y: 13 * T - 14 };
    return { W, H, tiles, ents, start, hidden, chips: ents.filter((e) => e.t === 'chip').length, terms: ents.filter((e) => e.t === 'term').length };
  }

  // ---------- state ----------
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function newRun(L, keep) {
    keep = keep || { answered: {}, got: {}, cp: null, deaths: 0, time: 0 };
    const cp = keep.cp || L.start;
    return {
      t: 0, time: keep.time || 0, won: false, pendingQ: null, mod: {}, fall: {}, ev: [], flags: {},
      answered: clone(keep.answered), got: clone(keep.got), cp: clone(cp), deaths: keep.deaths || 0,
      p: { x: cp.x, y: cp.y, w: 10, h: 14, vx: 0, vy: 0, onGround: false, coy: 0, buf: 0, held: false,
        face: 1, dead: false, deadT: 0, spring: 0, plat: -1, land: 0, run: 0 },
      ents: clone(L.ents), nb: L.ents.length,
    };
  }
  function keepOf(s) { return { answered: s.answered, got: s.got, cp: s.cp, deaths: s.deaths, time: s.time }; }

  function tileAt(L, s, tx, ty) {
    if (tx < 0 || tx >= L.W) return '#';
    if (ty < 0 || ty >= L.H) return '.';
    const i = ty * L.W + tx;
    const m = s.mod[i];
    return m !== undefined ? m : L.tiles[i];
  }
  const SOLID = '#Bf';
  function solid(L, s, tx, ty) { return SOLID.includes(tileAt(L, s, tx, ty)); }
  function overlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

  function gates(s) { return s.ents.filter((e) => e.t === 'gate' && !s.answered[e.q]); }

  function die(s, why) {
    const p = s.p; if (p.dead) return;
    p.dead = true; p.deadT = 0.75; s.deaths++; s.ev.push('die:' + why);
  }

  function answer(s, q) {
    s.answered[q] = true; s.pendingQ = null;
    const term = s.ents.find((e) => e.t === 'term' && e.q === q);
    if (term) s.cp = { x: term.x + 2, y: term.y + term.h - 14 };
    s.ev.push('gate');
  }

  // ---------- step ----------
  function step(L, s, inp) {
    const p = s.p;
    s.t += DT; s.time += DT;
    if (s.won || s.pendingQ != null) return;
    if (p.dead) { p.deadT -= DT; return; }

    // moving platforms first
    for (const e of s.ents) if (e.t === 'plat') {
      const k = 0.5 - 0.5 * Math.cos((2 * Math.PI * s.t) / e.per + e.ph);
      const nx = e.ax + (e.bx - e.ax) * k, ny = e.ay + (e.by - e.ay) * k;
      e.dx = nx - e.x; e.dy = ny - e.y; e.x = nx; e.y = ny;
    }

    // horizontal input
    const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    const acc = p.onGround ? P.ACC : P.AIRACC;
    if (dir) {
      if (Math.sign(p.vx) === -dir && p.onGround) p.vx += dir * P.FRICT * DT;
      p.vx += dir * acc * DT; p.face = dir;
    } else {
      const f = (p.onGround ? P.FRICT : 400) * DT;
      p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f;
    }
    p.vx = Math.max(-P.MAXVX, Math.min(P.MAXVX, p.vx));

    // jump with buffer and coyote time
    if (inp.jump && !p.held) p.buf = P.BUFFER; else p.buf -= DT;
    p.held = !!inp.jump;
    if (p.onGround) p.coy = P.COYOTE; else p.coy -= DT;
    if (p.buf > 0 && p.coy > 0) {
      p.vy = -P.JUMPV; p.buf = 0; p.coy = 0; p.onGround = false; p.spring = 0; s.ev.push('jump');
    }
    if (p.spring > 0) p.spring -= DT;
    else if (!inp.jump && p.vy < -P.JUMPCUT) p.vy = -P.JUMPCUT;
    p.vy = Math.min(P.MAXFALL, p.vy + P.GRAV * DT);

    // carried by platform
    let cx = 0, cy = 0;
    if (p.plat >= 0) { const pl = s.ents[p.plat]; cx = pl.dx; cy = pl.dy; }

    // move X
    p.x += p.vx * DT + cx;
    collideX(L, s, p);
    // move Y
    const prevBottom = p.y + p.h + cy;
    p.y += p.vy * DT + cy;
    const wasGround = p.onGround;
    p.onGround = false; p.plat = -1;
    collideY(L, s, p, prevBottom);
    if (p.onGround && !wasGround) { s.ev.push('land'); p.land = 0.12; }
    if (p.land > 0) p.land -= DT;
    if (p.y < -40) { p.y = -40; if (p.vy < 0) p.vy = 0; }

    // falling blocks
    for (const k in s.fall) {
      s.fall[k] -= DT;
      if (s.fall[k] <= 0) {
        delete s.fall[k]; s.mod[k] = '.';
        const tx = k % L.W, ty = Math.floor(k / L.W);
        s.ents.push({ t: 'debris', x: tx * T, y: ty * T, w: T, h: T, vy: 0, id: s.ents.length });
        s.ev.push('crumble');
      }
    }
    // hidden spikes pop up when you get close
    const pcx = p.x + p.w / 2, pb = p.y + p.h;
    for (const i of L.hidden) {
      if (s.mod[i] !== undefined) continue;
      const tx = i % L.W, ty = Math.floor(i / L.W);
      const sx = tx * T + 8;
      if (pcx > sx - 34 && pcx < sx + 12 && Math.abs(pb - (ty + 1) * T) < 40) { s.mod[i] = '^'; s.ev.push('pop'); }
    }

    // spikes
    const box = { x: p.x + 1, y: p.y + 2, w: p.w - 2, h: p.h - 2 };
    const x0 = Math.floor(box.x / T), x1 = Math.floor((box.x + box.w) / T);
    const y0 = Math.floor(box.y / T), y1 = Math.floor((box.y + box.h) / T);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (tileAt(L, s, tx, ty) === '^' && overlap(box, { x: tx * T + 2, y: ty * T + 8, w: 12, h: 8 })) die(s, 'spike');
    }
    if (p.y > L.H * T + 20) die(s, 'fall');

    updateEnts(L, s, p);
    if (s.ents.length > s.nb + 24) {
      const dyn = s.ents.slice(s.nb).filter((e) => !e.gone && e.t !== 'gone');
      s.ents = s.ents.slice(0, s.nb).concat(dyn);
    }
  }

  function collideX(L, s, p) {
    const y0 = Math.floor((p.y + 0.01) / T), y1 = Math.floor((p.y + p.h - 0.01) / T);
    if (p.vx >= 0 || true) {
      const tx = Math.floor((p.x + p.w) / T);
      for (let ty = y0; ty <= y1; ty++) if (solid(L, s, tx, ty)) { p.x = tx * T - p.w - 0.001; p.vx = Math.min(p.vx, 0); break; }
    }
    const tl = Math.floor(p.x / T);
    for (let ty = y0; ty <= y1; ty++) if (solid(L, s, tl, ty)) { p.x = (tl + 1) * T + 0.001; p.vx = Math.max(p.vx, 0); break; }
    for (const g of gates(s)) if (overlap(p, g)) {
      if (p.x + p.w / 2 < g.x + g.w / 2) p.x = g.x - p.w - 0.001; else p.x = g.x + g.w + 0.001;
      p.vx = 0;
    }
  }

  function collideY(L, s, p, prevBottom) {
    const x0 = Math.floor((p.x + 0.01) / T), x1 = Math.floor((p.x + p.w - 0.01) / T);
    if (p.vy >= 0) {
      const ty = Math.floor((p.y + p.h) / T);
      for (let tx = x0; tx <= x1; tx++) {
        const c = tileAt(L, s, tx, ty);
        if (SOLID.includes(c) || (c === '-' && prevBottom <= ty * T + 0.5)) {
          p.y = ty * T - p.h; p.vy = 0; p.onGround = true;
          if (c === 'f') { const i = ty * L.W + tx; if (s.fall[i] === undefined && s.mod[i] === undefined) { s.fall[i] = 0.32; s.ev.push('shake'); } }
        }
      }
      // check neighbour fall tiles under feet too
      if (p.onGround) {
        const ty2 = Math.floor((p.y + p.h + 1) / T);
        for (let tx = x0; tx <= x1; tx++) if (tileAt(L, s, tx, ty2) === 'f') {
          const i = ty2 * L.W + tx; if (s.fall[i] === undefined && s.mod[i] === undefined) { s.fall[i] = 0.32; s.ev.push('shake'); }
        }
      }
      for (const e of s.ents) if (e.t === 'plat') {
        if (p.x + p.w > e.x && p.x < e.x + e.w && prevBottom <= e.y + 1 && p.y + p.h >= e.y) {
          p.y = e.y - p.h; p.vy = 0; p.onGround = true; p.plat = s.ents.indexOf(e);
        }
      }
    } else {
      const ty = Math.floor(p.y / T);
      for (let tx = x0; tx <= x1; tx++) if (solid(L, s, tx, ty)) { p.y = (ty + 1) * T; p.vy = 0; break; }
    }
    for (const g of gates(s)) if (overlap(p, g)) { if (p.vy > 0) { p.y = g.y - p.h; p.vy = 0; p.onGround = true; } }
  }

  function groundBelow(L, s, x, y) {
    const tx = Math.floor(x / T), ty = Math.floor(y / T);
    return solid(L, s, tx, ty);
  }

  function updateEnts(L, s, p) {
    const pbox = { x: p.x + 1, y: p.y + 1, w: p.w - 2, h: p.h - 1 };
    const pcx = p.x + p.w / 2;
    for (let i = 0; i < s.ents.length; i++) {
      const e = s.ents[i];
      switch (e.t) {
        case 'chip':
          if (!s.got[e.id] && overlap(pbox, e)) { s.got[e.id] = true; s.ev.push('chip'); }
          break;
        case 'fakechip':
          if (!e.boom && overlap(pbox, e)) { e.boom = 1; s.ev.push('boom'); die(s, 'fakechip'); }
          break;
        case 'spring':
          if (e.k > 0) e.k -= DT;
          if (p.vy >= 0 && overlap(pbox, e)) { p.vy = -P.SPRINGV; p.spring = 0.35; p.onGround = false; e.k = 0.25; s.ev.push('spring'); }
          break;
        case 'term':
          if (!s.answered[e.q] && overlap(pbox, e)) { s.pendingQ = e.q; s.cp = { x: e.x + 2, y: e.y + e.h - 14 }; s.ev.push('term'); return; }
          break;
        case 'exit':
          if (e.run && !e.moving && Math.abs(pcx - (e.x + e.w / 2)) < 34) { e.moving = 1; s.ev.push('troll'); }
          if (e.moving === 1) { e.x += 260 * DT; if (e.x >= e.run) { e.x = e.run; e.moving = 2; } }
          else if (overlap(pbox, e)) { s.won = true; s.ev.push('win'); }
          break;
        case 'bug': case 'dormant': {
          if (!e.alive) { if (e.dt > 0) e.dt -= DT; break; }
          if (e.t === 'dormant' && !e.awake) {
            if (pcx > e.x + 30) { e.wt += DT; if (e.wt > 0.25) { e.awake = 1; s.ev.push('wake'); } }
            if (!e.awake) break;
          }
          if (e.t === 'dormant') e.vx = Math.sign(pcx - (e.x + e.w / 2)) * 78 || 78;
          const nx = e.x + e.vx * DT;
          const ahead = e.vx > 0 ? nx + e.w : nx;
          const wallHit = solid(L, s, Math.floor(ahead / T), Math.floor((e.y + e.h - 2) / T)) || gates(s).some((g) => overlap({ x: nx, y: e.y, w: e.w, h: e.h }, g));
          const floor = groundBelow(L, s, ahead, e.y + e.h + 2);
          if (wallHit || (!floor && e.t === 'bug')) e.vx = -e.vx; else e.x = nx;
          if (e.t === 'dormant' && !floor) { e.x -= e.vx * DT; }
          if (overlap(pbox, e)) {
            if (p.vy > 40 && p.y + p.h - e.y < 9) { e.alive = 0; e.dt = 0.4; p.vy = -P.STOMP; p.spring = 0.12; s.ev.push('stomp'); }
            else die(s, e.t);
          }
          break;
        }
        case 'hook': {
          if (e.st === 0 && Math.abs(pcx - (e.x + e.w / 2)) < 42 && p.y > e.y) { e.st = 1; s.ev.push('hook'); }
          if (e.st === 1) {
            e.vy += 1700 * DT; e.y += e.vy * DT;
            if (solid(L, s, Math.floor((e.x + 5) / T), Math.floor((e.y + e.h) / T))) { e.y = Math.floor((e.y + e.h) / T) * T - e.h; e.st = 2; e.vy = 0; e.wait = 0.5; }
          } else if (e.st === 2) {
            e.wait -= DT; if (e.wait <= 0) { e.y -= 90 * DT; if (e.y <= e.y0) { e.y = e.y0; e.st = 3; } }
          }
          if (e.st !== 3 && e.st !== 0 && overlap(pbox, e)) die(s, 'hook');
          if (e.st === 0 && overlap(pbox, e)) die(s, 'hook');
          break;
        }
        case 'saw': {
          e.x += e.vx * DT; e.rot += e.vx * DT * 0.25;
          if (e.x > e.bx) { e.x = e.bx; e.vx = -Math.abs(e.vx); } else if (e.x < e.ax) { e.x = e.ax; e.vx = Math.abs(e.vx); }
          if (overlap(pbox, { x: e.x + 2, y: e.y + 2, w: e.w - 4, h: e.h - 2 })) die(s, 'saw');
          break;
        }
        case 'crusher': {
          // 0 idle up, 1 shaking, 2 falling, 3 resting down, 4 rising
          if (e.st === 0) { if (Math.abs(pcx - (e.x + 8)) < 26 && p.y > e.y) { e.st = 1; e.tm = 0.32; s.ev.push('crush'); } }
          else if (e.st === 1) { e.tm -= DT; if (e.tm <= 0) { e.st = 2; e.vy = 0; } }
          else if (e.st === 2) { e.vy = Math.min(e.vy + 2600 * DT, 900); e.y += e.vy * DT; if (e.y >= e.yb) { e.y = e.yb; e.st = 3; e.tm = 0.7; s.ev.push('slam'); } }
          else if (e.st === 3) { e.tm -= DT; if (e.tm <= 0) e.st = 4; }
          else if (e.st === 4) { e.y -= 70 * DT; if (e.y <= e.y0) { e.y = e.y0; e.st = 0; } }
          if ((e.st === 2 || e.st === 3) && overlap(pbox, { x: e.x + 1, y: e.y, w: e.w - 2, h: e.h })) die(s, 'crusher');
          break;
        }
        case 'laser': {
          const ph = ((s.t / e.per + e.ph) % 1 + 1) % 1;
          e.on = ph < 0.42 ? 1 : ph > 0.78 ? 0.5 : 0;   // 0.5 = warning flicker
          if (e.on === 1 && overlap(pbox, e)) die(s, 'laser');
          break;
        }
        case 'spawner': {
          e.acc += DT;
          if (p.x < e.a * T - 320 || p.x > e.b * T + 200) { e.acc = Math.min(e.acc, e.every); break; }
          if (e.acc >= e.every) {
            e.acc -= e.every;
            const n = e.b - e.a + 1;
            const col = e.a + ((e.k * 5 + Math.floor(e.k / n)) % n);
            e.k++;
            s.ents.push({ t: 'drop', x: col * T + 4, y: -12, w: 8, h: 9, vy: 120, id: s.ents.length });
          }
          break;
        }
        case 'drop':
          if (e.gone) break;
          e.y += e.vy * DT;
          if (solid(L, s, Math.floor((e.x + 4) / T), Math.floor((e.y + e.h) / T)) || e.y > L.H * T) { e.gone = 1; s.ev.push('splash'); break; }
          if (overlap(pbox, e)) { e.gone = 1; die(s, 'push'); }
          break;
        case 'debris':
          e.vy += 900 * DT; e.y += e.vy * DT; if (e.y > L.H * T + 40) e.t = 'gone';
          break;
        case 'chase':
          if (s.flags.kill) { e.on = 2; break; }
          if (!e.on && p.x > e.trig) { e.on = 1; e.x = p.x - e.gap; s.ev.push('alarm'); }
          if (e.on === 1) { e.x += e.speed * DT; if (p.x < e.x) die(s, 'chase'); }
          break;
        case 'kill':
          if (!s.flags.kill && overlap(pbox, e)) { s.flags.kill = 1; s.ev.push('killswitch'); }
          break;
      }
      if (p.dead) return;
    }
  }

  const api = { T, H, DT, P, build, newRun, keepOf, step, answer, tileAt, solid, clone };
  if (typeof module !== 'undefined') module.exports = api; else root.Sim = api;
})(typeof window !== 'undefined' ? window : globalThis);
