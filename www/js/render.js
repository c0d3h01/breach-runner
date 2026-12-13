// Breach Runner: canvas renderer (pixel-art style, drawn in code).
(function () {
  'use strict';
  const T = 16;
  const THEMES = {
    train:     { sky: ['#0b1622', '#173447'], g: '#22404f', g2: '#1a3240', top: '#5ee6c4', acc: '#5ee6c4', deco: 'grid' },
    linkedin:  { sky: ['#081427', '#123a6b'], g: '#1c3d6b', g2: '#142e52', top: '#4aa3ff', acc: '#9fd0ff', deco: 'city' },
    twitter:   { sky: ['#05101b', '#0f3550'], g: '#163950', g2: '#0f2a3c', top: '#38bdf8', acc: '#bae6fd', deco: 'clouds' },
    target:    { sky: ['#160507', '#3a0e14'], g: '#47161e', g2: '#341017', top: '#ff4d5e', acc: '#ffc2c8', deco: 'store' },
    wannacry:  { sky: ['#140404', '#3d0d0d'], g: '#3a1616', g2: '#2a0f0f', top: '#ff6b3d', acc: '#ffd0bf', deco: 'servers' },
    equifax:   { sky: ['#11061c', '#2e1446'], g: '#2f1f4a', g2: '#221636', top: '#c084fc', acc: '#ead5ff', deco: 'servers' },
    colonial:  { sky: ['#191105', '#3a2a0e'], g: '#3b2f1a', g2: '#2b2212', top: '#ffb020', acc: '#ffe2a3', deco: 'pipes' },
    uber:      { sky: ['#040404', '#1c1c1c'], g: '#2a2a2a', g2: '#1d1d1d', top: '#e5e5e5', acc: '#ffffff', deco: 'city' },
    notpetya:  { sky: ['#081005', '#1d2e0e'], g: '#26331a', g2: '#1b2512', top: '#9be15d', acc: '#dcf7c4', deco: 'containers' },
    solarwinds:{ sky: ['#100902', '#36200a'], g: '#3a2610', g2: '#2a1b0b', top: '#ff9a1f', acc: '#ffd9a6', deco: 'servers' },
    log4shell: { sky: ['#03110d', '#0b3326'], g: '#0f3a2c', g2: '#0a2a20', top: '#34f5a6', acc: '#c4ffe6', deco: 'code' },
    moveit:    { sky: ['#08081a', '#1a1a4a'], g: '#1f2257', g2: '#171a42', top: '#7c8cff', acc: '#d4d9ff', deco: 'grid' },
    retro:     { sky: ['#0a0614', '#3a1452'], g: '#2b1d4a', g2: '#21163a', top: '#ff4fd8', acc: '#ffd1f5', deco: 'retro' },
    bank:      { sky: ['#04100b', '#123526'], g: '#1b3a2e', g2: '#142c23', top: '#facc15', acc: '#fde68a', deco: 'vault', wx: 'rain' },
    ics:       { sky: ['#120c05', '#3d2a10'], g: '#3a2c18', g2: '#2b2011', top: '#f59e0b', acc: '#fcd34d', deco: 'factory', wx: 'embers' },
    crypto:    { sky: ['#020c14', '#0c2f45'], g: '#123247', g2: '#0d2536', top: '#22d3ee', acc: '#a5f3fc', deco: 'chain', wx: 'motes' },
    cloud:     { sky: ['#071226', '#24497f'], g: '#1e3a66', g2: '#172e52', top: '#60a5fa', acc: '#dbeafe', deco: 'clouds', wx: 'motes' },
    mobile:    { sky: ['#0d0618', '#311449'], g: '#30184a', g2: '#241238', top: '#a78bfa', acc: '#ede9fe', deco: 'towers', wx: 'rain' },
    health:    { sky: ['#03120f', '#0d3b35'], g: '#0f3d37', g2: '#0b2e2a', top: '#2dd4bf', acc: '#ccfbf1', deco: 'health', wx: 'motes' },
    gov:       { sky: ['#0b0b14', '#272744'], g: '#2a2a45', g2: '#202036', top: '#f87171', acc: '#fecaca', deco: 'gov', wx: 'snow' },
    supply:    { sky: ['#0f0a04', '#33220d'], g: '#3a2a15', g2: '#2b1f10', top: '#fb923c', acc: '#fed7aa', deco: 'containers', wx: 'embers' },
    code:      { sky: ['#020c05', '#072a15'], g: '#0b2e18', g2: '#082312', top: '#4ade80', acc: '#bbf7d0', deco: 'code' },
  };
  Object.assign(THEMES.wannacry, { wx: 'embers' }); Object.assign(THEMES.equifax, { wx: 'rain' }); Object.assign(THEMES.colonial, { wx: 'embers' });
  Object.assign(THEMES.notpetya, { wx: 'rain' }); Object.assign(THEMES.solarwinds, { wx: 'embers' }); Object.assign(THEMES.uber, { wx: 'rain' });
  Object.assign(THEMES.moveit, { wx: 'motes' }); Object.assign(THEMES.linkedin, { wx: 'motes' }); Object.assign(THEMES.train, { wx: 'motes' });

  function hash(n) { n = (n ^ 61) ^ (n >>> 16); n = n + (n << 3); n = n ^ (n >>> 4); n = Math.imul(n, 0x27d4eb2d); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; }

  const R = {
    THEMES,
    parts: [],
    shake: 0,
    cam: 0,
    burst(x, y, color, n, spd) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = (0.3 + Math.random()) * (spd || 120);
        this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.5 + Math.random() * 0.5, c: color, s: Math.random() < 0.5 ? 2 : 3 });
      }
    },
    dust(x, y) { for (let i = 0; i < 5; i++) this.parts.push({ x: x + (Math.random() - 0.5) * 10, y, vx: (Math.random() - 0.5) * 60, vy: -Math.random() * 30, life: 0.3, c: 'rgba(255,255,255,.5)', s: 2 }); },
    tick(dt) {
      for (const p of this.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 400 * dt; p.life -= dt; }
      this.parts = this.parts.filter((p) => p.life > 0);
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    },

    draw(ctx, vw, vh, L, s, theme, time, extra) {
      const th = THEMES[theme] || THEMES.train;
      const p = s.p;
      // camera
      const target = Math.max(0, Math.min(L.W * T - vw, p.x + p.w / 2 - vw * 0.4));
      this.cam += (target - this.cam) * Math.min(1, extra.dt * 8);
      if (extra.snap) this.cam = target;
      const cam = Math.round(this.cam);
      const maxY = L.H * T - vh - 12;
      const ty = Math.max(0, Math.min(maxY, p.y + 7 - vh * 0.56));
      if (this.camY === undefined || extra.snap) this.camY = ty;
      this.camY += (ty - this.camY) * Math.min(1, extra.dt * 6);
      const camY = Math.round(this.camY);
      const sx = this.shake ? (Math.random() - 0.5) * this.shake : 0, sy = this.shake ? (Math.random() - 0.5) * this.shake : 0;

      // sky
      const gr = ctx.createLinearGradient(0, 0, 0, vh);
      gr.addColorStop(0, th.sky[0]); gr.addColorStop(1, th.sky[1]);
      ctx.fillStyle = gr; ctx.fillRect(0, 0, vw, vh);
      this.far(ctx, vw, vh, th, cam, time);
      this.deco(ctx, vw, vh, th, cam, time);
      this.fog(ctx, vw, vh, th, 0.18);

      ctx.save();
      ctx.translate(-cam + sx, -camY + sy);
      const tx0 = Math.max(0, Math.floor(cam / T) - 1), tx1 = Math.min(L.W - 1, Math.ceil((cam + vw) / T) + 1);
      const Sim = window.Sim;
      const at = (x, y) => Sim.tileAt(L, s, x, y);
      const isG = (c) => c === '#' || c === 'x' || c === 'B';
      for (let y = 0; y < L.H; y++) for (let x = tx0; x <= tx1; x++) {
        const c = at(x, y);
        if (c === '.') continue;
        const px = x * T, py = y * T;
        if (c === '#' || c === 'x') {
          ctx.fillStyle = hash(x * 131 + y * 17) < 0.18 ? th.g2 : th.g; ctx.fillRect(px, py, T, T);
          ctx.fillStyle = 'rgba(0,0,0,.18)'; if (hash(x * 31 + y * 7) < 0.25) ctx.fillRect(px + 3 + (hash(x + y) * 8 | 0), py + 6, 3, 2);
          let dep = 0; while (dep < 5 && isG(at(x, y - dep - 1))) dep++;
          if (dep) { ctx.fillStyle = 'rgba(0,0,0,' + Math.min(0.5, dep * 0.1) + ')'; ctx.fillRect(px, py, T, T); }
          if (!isG(at(x, y - 1)) && at(x, y - 1) !== 'f') {
            ctx.globalAlpha = 0.22; ctx.fillStyle = th.top; ctx.fillRect(px, py - 3, T, 3); ctx.globalAlpha = 0.5; ctx.fillRect(px, py + 3, T, 2); ctx.globalAlpha = 1;
            ctx.fillStyle = th.top; ctx.fillRect(px, py, T, 3);
            ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(px + 2, py, 4, 1);
            if (c === 'x') { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(px + 9, py + 1, 1, 3); ctx.fillRect(px + 10, py + 3, 1, 2); }
          }
          if (!isG(at(x - 1, y))) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(px, py, 2, T); }
        } else if (c === 'B') {
          ctx.fillStyle = th.g; ctx.fillRect(px, py, T, T);
          ctx.fillStyle = th.top; ctx.globalAlpha = 0.5; ctx.fillRect(px, py + 7, T, 1); ctx.fillRect(px + 7, py, 1, 7); ctx.fillRect(px + 3, py + 8, 1, 8); ctx.fillRect(px + 12, py + 8, 1, 8); ctx.globalAlpha = 1;
          ctx.strokeStyle = th.top; ctx.lineWidth = 1; ctx.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
        } else if (c === 'f') {
          const i = y * L.W + x; const sh = s.fall[i] !== undefined ? (Math.random() - 0.5) * 3 : 0;
          this.crate(ctx, px + sh, py, th);
        } else if (c === '-') {
          ctx.fillStyle = th.top; ctx.fillRect(px, py, T, 3);
          ctx.fillStyle = th.g2; ctx.fillRect(px, py + 3, T, 2);
          ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(px + 2, py, 3, 1);
        } else if (c === '^') {
          this.spikes(ctx, px, py);
        }
      }
      // entities
      for (const e of s.ents) this.ent(ctx, e, s, th, time, L);
      const FX = window.FX;
      if (FX) FX.draw(ctx, th, this, cam, vw);
      // player, with a soft shadow on the ground below
      if (!p.dead) {
        this.shadow(ctx, L, s, p);
        if (FX) FX.drawScarf(ctx, p);
        this.player(ctx, p, time, !!FX);
      }
      // particles
      for (const q of this.parts) { ctx.globalAlpha = Math.min(1, q.life * 2); ctx.fillStyle = q.c; ctx.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); }
      ctx.globalAlpha = 1;
      // chase wall on top
      for (const e of s.ents) if (e.t === 'chase' && e.on) this.chase(ctx, e, vh, time, cam, camY);
      this.lights(ctx, s, th, time, cam, vw);
      ctx.restore();
      this.weather(ctx, vw, vh, th, cam, time, extra.dt || 0.016);
      this.vignette(ctx, vw, vh);
    },

    shadow(ctx, L, s, p) {
      const tx = Math.floor((p.x + 5) / T);
      let ty = Math.floor((p.y + p.h) / T);
      while (ty < L.H && !'#xBf-'.includes(window.Sim.tileAt(L, s, tx, ty))) ty++;
      if (ty >= L.H) return;
      const d = ty * T - (p.y + p.h);
      if (d > 90) return;
      const k = 1 - d / 90;
      ctx.globalAlpha = 0.35 * k; ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.ellipse(p.x + 5, ty * T + 0.5, 3 + 4 * k, 1.5, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    },
    glow(ctx, x, y, r, color, a) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    },
    lights(ctx, s, th, time, cam, vw) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const p = s.p, on = (x) => x > cam - 60 && x < cam + vw + 60;
      if (!p.dead) this.glow(ctx, p.x + 5, p.y + 6, 34, th.top, 0.16);
      for (const e of s.ents) {
        if (!on(e.x)) continue;
        switch (e.t) {
          case 'term': this.glow(ctx, e.x + 7, e.y + 5, 26, s.answered[e.q] ? '#22c55e' : th.top, 0.28 + 0.08 * Math.sin(time * 5)); break;
          case 'exit': this.glow(ctx, e.x + 9, e.y + 14, 40, th.acc, 0.3); break;
          case 'gate': if (!s.answered[e.q]) this.glow(ctx, e.x + 5, e.h - 20, 30, '#ff3b30', 0.3); break;
          case 'laser': if (e.on === 1) this.glow(ctx, e.x + 2, e.h - 4, 22, '#ff2d55', 0.5); break;
          case 'chip': if (!s.got[e.id]) this.glow(ctx, e.x + 4, e.y + 4, 14, '#facc15', 0.35); break;
          case 'kill': this.glow(ctx, e.x + 6, e.y + 4, 24, s.flags.kill ? '#22c55e' : '#ef4444', 0.35); break;
          case 'saw': this.glow(ctx, e.x + 6, e.y + 10, 16, '#fbbf24', 0.25); break;
          case 'crusher': if (e.st === 1) this.glow(ctx, e.x + 8, e.y + 8, 22, '#ef4444', 0.45); break;
          case 'spring': this.glow(ctx, e.x + 7, e.y, 12, '#f43f5e', 0.2); break;
          default: break;
        }
      }
      ctx.restore(); ctx.globalAlpha = 1;
    },
    vignette(ctx, vw, vh) {
      if (!this._vig || this._vig.w !== vw) {
        const g = ctx.createRadialGradient(vw / 2, vh / 2, vh * 0.35, vw / 2, vh / 2, vw * 0.75);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)');
        this._vig = { w: vw, g };
      }
      ctx.fillStyle = this._vig.g; ctx.fillRect(0, 0, vw, vh);
    },
    fog(ctx, vw, vh, th, a) {
      const g = ctx.createLinearGradient(0, vh * 0.55, 0, vh);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, th.sky[1]);
      ctx.globalAlpha = a * 3; ctx.fillStyle = g; ctx.fillRect(0, vh * 0.55, vw, vh * 0.45); ctx.globalAlpha = 1;
    },
    far(ctx, vw, vh, th, cam, time) {
      // distant ridge and a big soft moon/sun for depth
      ctx.save();
      ctx.globalAlpha = 0.18; ctx.fillStyle = th.acc;
      ctx.beginPath(); ctx.arc(vw * 0.78, vh * 0.26, 26, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.07; ctx.beginPath(); ctx.arc(vw * 0.78, vh * 0.26, 44, 0, 7); ctx.fill();
      const par = cam * 0.08;
      ctx.globalAlpha = 0.5; ctx.fillStyle = th.sky[0];
      ctx.beginPath(); ctx.moveTo(0, vh);
      for (let x = -8; x <= vw + 8; x += 8) { const u = (x + par) / 8; const h = 40 + Math.sin(u * 0.21) * 16 + Math.sin(u * 0.53 + 1) * 9 + hash(Math.floor(u)) * 6; ctx.lineTo(x, vh - h - 30); }
      ctx.lineTo(vw, vh); ctx.fill();
      // slow light beams
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.035; ctx.fillStyle = th.acc;
      for (let i = 0; i < 3; i++) { const bx = ((i * 190 - cam * 0.15 + time * 4) % (vw + 200) + vw + 200) % (vw + 200) - 100; ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx + 30, 0); ctx.lineTo(bx + 110, vh); ctx.lineTo(bx + 60, vh); ctx.fill(); }
      ctx.restore();
    },
    weather(ctx, vw, vh, th, cam, time, dt) {
      const kind = th.wx; if (!kind) return;
      if (!this._wx || this._wx.kind !== kind) {
        this._wx = { kind, ps: [] };
        for (let i = 0; i < (kind === 'rain' ? 70 : 40); i++) this._wx.ps.push({ x: Math.random() * 900, y: Math.random() * vh, v: 0.5 + Math.random(), ph: Math.random() * 7 });
      }
      ctx.save();
      for (const q of this._wx.ps) {
        if (kind === 'rain') { q.y += 260 * q.v * dt; q.x -= 60 * dt; }
        else if (kind === 'snow') { q.y += 22 * q.v * dt; q.x += Math.sin(time + q.ph) * 12 * dt; }
        else if (kind === 'embers') { q.y -= 26 * q.v * dt; q.x += Math.sin(time * 2 + q.ph) * 10 * dt; }
        else { q.y -= 6 * q.v * dt; q.x += Math.sin(time * 0.7 + q.ph) * 5 * dt; }
        if (q.y > vh + 10) { q.y = -10; q.x = Math.random() * 900; } if (q.y < -10) { q.y = vh + 10; q.x = Math.random() * 900; }
        const sx = ((q.x - cam * 0.6 * q.v) % (vw + 20) + vw + 20) % (vw + 20) - 10;
        if (kind === 'rain') { ctx.globalAlpha = 0.25; ctx.fillStyle = th.acc; ctx.fillRect(sx, q.y, 1, 6); }
        else if (kind === 'snow') { ctx.globalAlpha = 0.6; ctx.fillStyle = '#fff'; ctx.fillRect(sx, q.y, q.v > 1 ? 2 : 1, q.v > 1 ? 2 : 1); }
        else if (kind === 'embers') { ctx.globalAlpha = 0.5 + 0.4 * Math.sin(time * 6 + q.ph); ctx.fillStyle = q.v > 1 ? '#fbbf24' : '#f97316'; ctx.fillRect(sx, q.y, 1.5, 1.5); }
        else { ctx.globalAlpha = 0.25 + 0.25 * Math.sin(time * 2 + q.ph); ctx.fillStyle = th.acc; ctx.fillRect(sx, q.y, 1, 1); }
      }
      ctx.restore();
    },

    crate(ctx, x, y, th) {
      ctx.fillStyle = '#6b4a2b'; ctx.fillRect(x, y, T, T);
      ctx.fillStyle = '#8a6239'; ctx.fillRect(x + 1, y + 1, T - 2, 4); ctx.fillRect(x + 1, y + 11, T - 2, 4);
      ctx.fillStyle = '#3b2615'; ctx.fillRect(x, y, T, 1); ctx.fillRect(x, y + T - 1, T, 1); ctx.fillRect(x + 7, y + 5, 2, 6);
      ctx.fillStyle = th.top; ctx.fillRect(x, y, T, 2);
    },
    spikes(ctx, px, py) {
      ctx.fillStyle = '#cbd5e1';
      for (let i = 0; i < 3; i++) { const bx = px + 1 + i * 5; ctx.beginPath(); ctx.moveTo(bx, py + T); ctx.lineTo(bx + 2.5, py + 7); ctx.lineTo(bx + 5, py + T); ctx.fill(); }
      ctx.fillStyle = '#ff3355';
      for (let i = 0; i < 3; i++) ctx.fillRect(px + 3 + i * 5, py + 7, 1, 2);
    },

    deco(ctx, vw, vh, th, cam, time) {
      const par = cam * 0.3;
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.fillStyle = th.acc;
      const d = th.deco;
      if (d === 'grid') {
        ctx.globalAlpha = 0.08; ctx.strokeStyle = th.acc; ctx.lineWidth = 1;
        const off = -(par % 32);
        for (let x = off; x < vw; x += 32) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, vh); ctx.stroke(); }
        for (let y = 0; y < vh; y += 32) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(vw, y + 0.5); ctx.stroke(); }
      } else if (d === 'city' || d === 'store') {
        const start = Math.floor(par / 40) - 1;
        for (let i = start; i < start + vw / 40 + 3; i++) {
          const h = 50 + hash(i + 7) * 110, w = 30 + hash(i * 3) * 14, x = i * 40 - par;
          ctx.globalAlpha = 0.16; ctx.fillStyle = th.acc; ctx.fillRect(x, vh - h - 40, w, h + 40);
          ctx.globalAlpha = 0.35; ctx.fillStyle = th.top;
          for (let wy = vh - h - 32; wy < vh - 50; wy += 10) for (let wx = x + 4; wx < x + w - 4; wx += 7) if (hash(i * 97 + wx * 3 + wy) < 0.35) ctx.fillRect(wx, wy, 3, 4);
        }
        if (d === 'store') { ctx.globalAlpha = 0.25; ctx.fillStyle = th.top; ctx.beginPath(); ctx.arc(vw - 60, 50, 18, 0, 7); ctx.fill(); ctx.fillStyle = th.sky[0]; ctx.beginPath(); ctx.arc(vw - 60, 50, 11, 0, 7); ctx.fill(); ctx.fillStyle = th.top; ctx.beginPath(); ctx.arc(vw - 60, 50, 5, 0, 7); ctx.fill(); }
      } else if (d === 'clouds') {
        for (let i = 0; i < 7; i++) {
          const x = ((i * 137 - par * (0.4 + i * 0.05) + time * 6) % (vw + 120) + vw + 120) % (vw + 120) - 60, y = 20 + (i * 53) % 120;
          ctx.globalAlpha = 0.12; ctx.fillStyle = th.acc; ctx.fillRect(x, y, 48, 10); ctx.fillRect(x + 8, y - 6, 26, 6); ctx.fillRect(x + 30, y - 3, 12, 3);
        }
        // bird-like logo shapes far away
        ctx.globalAlpha = 0.2; ctx.fillStyle = th.top;
        for (let i = 0; i < 4; i++) { const x = ((i * 211 - par * 0.6 + time * 14) % (vw + 40) + vw + 40) % (vw + 40) - 20, y = 40 + i * 27 + Math.sin(time * 3 + i) * 4; ctx.fillRect(x, y, 6, 2); ctx.fillRect(x + 2, y - 2, 2, 2); ctx.fillRect(x - 2, y - 1 + (Math.sin(time * 10 + i) > 0 ? -1 : 1), 3, 1); }
      } else if (d === 'servers') {
        const start = Math.floor(par / 56) - 1;
        for (let i = start; i < start + vw / 56 + 3; i++) {
          const x = i * 56 - par, h = 120 + hash(i) * 50;
          ctx.globalAlpha = 0.18; ctx.fillStyle = th.acc; ctx.fillRect(x, vh - h - 30, 40, h + 30);
          for (let r = 0; r < h / 12; r++) {
            const y = vh - h - 24 + r * 12; ctx.globalAlpha = 0.25; ctx.fillStyle = th.sky[0]; ctx.fillRect(x + 3, y, 34, 8);
            const on = Math.sin(time * (2 + hash(i * 13 + r) * 6) + r) > 0.2;
            ctx.globalAlpha = on ? 0.8 : 0.2; ctx.fillStyle = hash(i + r * 5) < 0.3 ? '#ff4d5e' : th.top; ctx.fillRect(x + 32, y + 3, 2, 2);
          }
        }
      } else if (d === 'pipes') {
        ctx.globalAlpha = 0.2; ctx.fillStyle = th.acc;
        for (let k = 0; k < 3; k++) { const y = 60 + k * 50; ctx.fillRect(0, y, vw, 8); const off = -(par * (0.5 + k * 0.2)) % 90; for (let x = off; x < vw; x += 90) ctx.fillRect(x, y - 3, 6, 14); }
        const start = Math.floor(par / 120) - 1;
        for (let i = start; i < start + vw / 120 + 3; i++) { const x = i * 120 - par; ctx.globalAlpha = 0.14; ctx.fillRect(x, vh - 150, 50, 150); ctx.beginPath(); ctx.arc(x + 25, vh - 150, 25, Math.PI, 0); ctx.fill(); }
      } else if (d === 'containers') {
        const cols = ['#9be15d', '#3b82f6', '#ef4444', '#f59e0b'];
        const start = Math.floor(par / 44) - 1;
        for (let i = start; i < start + vw / 44 + 3; i++) {
          const x = i * 44 - par, n = 2 + (hash(i) * 4 | 0);
          for (let k = 0; k < n; k++) { ctx.globalAlpha = 0.2; ctx.fillStyle = cols[(hash(i * 7 + k) * 4) | 0]; ctx.fillRect(x, vh - 40 - (k + 1) * 22, 40, 20); ctx.globalAlpha = 0.25; ctx.fillStyle = '#000'; for (let r = 4; r < 40; r += 6) ctx.fillRect(x + r, vh - 40 - (k + 1) * 22 + 2, 1, 16); }
        }
      } else if (d === 'code') {
        ctx.font = '8px monospace'; ctx.globalAlpha = 0.18; ctx.fillStyle = th.top;
        const cols = Math.ceil(vw / 12) + 2;
        for (let c = 0; c < cols; c++) {
          const gx = c * 12 - (par % 12), speed = 20 + hash(c + Math.floor(par / 12)) * 40;
          for (let r = 0; r < 4; r++) { const y = ((time * speed + r * 70 + hash(c) * 300) % (vh + 40)) - 20; ctx.fillText(hash(c * 7 + r) < 0.5 ? '$' : (hash(c + r) < 0.5 ? '{' : '}'), gx, y); }
        }
      } else if (d === 'retro') {
        // synthwave sun with stripes and a perspective floor grid
        const cx = vw * 0.5, cy = vh * 0.58;
        ctx.globalAlpha = 0.32; const sg = ctx.createLinearGradient(0, cy - 50, 0, cy);
        sg.addColorStop(0, '#ffd166'); sg.addColorStop(1, th.top); ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(cx, cy, 50, Math.PI, 0); ctx.fill();
        ctx.fillStyle = th.sky[1]; for (let k = 0; k < 6; k++) ctx.fillRect(cx - 52, cy - 6 - k * 7, 104, 1 + k * 0.4);
        ctx.globalAlpha = 0.13; ctx.strokeStyle = th.top; ctx.lineWidth = 1;
        for (let k = 0; k < 8; k++) { const y = cy + Math.pow(k / 8, 2) * (vh - cy); ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(vw, y + 0.5); ctx.stroke(); }
        for (let k = -10; k <= 10; k++) { const x0 = cx + k * 30 - (par % 30); ctx.beginPath(); ctx.moveTo(cx + (x0 - cx) * 0.15, cy); ctx.lineTo(x0 * 1.0 + (x0 - cx) * 1.5, vh); ctx.stroke(); }
        // old CRT monitors drifting past
        const start = Math.floor(par / 90) - 1;
        for (let i = start; i < start + vw / 90 + 3; i++) { const x = i * 90 - par, y = 30 + hash(i) * 50; ctx.globalAlpha = 0.18; ctx.fillStyle = th.acc; ctx.fillRect(x, y, 26, 20); ctx.globalAlpha = 0.35; ctx.fillStyle = th.sky[0]; ctx.fillRect(x + 3, y + 3, 20, 13); ctx.globalAlpha = 0.6; ctx.fillStyle = th.top; if (Math.sin(time * 3 + i) > 0) ctx.fillRect(x + 5, y + 6, 6, 1); ctx.fillRect(x + 5, y + 9, 10, 1); }
      } else if (d === 'vault') {
        const start = Math.floor(par / 140) - 1;
        for (let i = start; i < start + vw / 140 + 3; i++) {
          const x = i * 140 - par, base = vh - 30;
          ctx.globalAlpha = 0.16; ctx.fillStyle = th.acc;
          ctx.beginPath(); ctx.moveTo(x - 6, base - 96); ctx.lineTo(x + 56, base - 124); ctx.lineTo(x + 118, base - 96); ctx.fill();
          ctx.fillRect(x, base - 96, 112, 8); ctx.fillRect(x - 4, base - 6, 120, 6);
          for (let k = 0; k < 5; k++) ctx.fillRect(x + 6 + k * 23, base - 86, 10, 80);
          ctx.globalAlpha = 0.3; ctx.fillStyle = th.top; ctx.beginPath(); ctx.arc(x + 56, base - 108, 5, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 0.12; ctx.font = 'bold 9px monospace'; ctx.fillStyle = th.top;
        for (let k = 0; k < 5; k++) { const y = 20 + k * 14, off = ((time * 18 + k * 60) % (vw + 120)); ctx.fillText('$ ' + (1000 + ((k * 7919 + (time | 0) * 13) % 9000)), vw - off, y); }
      } else if (d === 'factory') {
        const start = Math.floor(par / 110) - 1;
        for (let i = start; i < start + vw / 110 + 3; i++) {
          const x = i * 110 - par, base = vh - 30, h = 60 + hash(i) * 40;
          ctx.globalAlpha = 0.09; ctx.fillStyle = th.acc;
          ctx.fillRect(x, base - h, 70, h); ctx.fillRect(x + 50, base - h - 50, 10, 50);
          for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * 23, base - h); ctx.lineTo(x + k * 23 + 23, base - h - 14); ctx.lineTo(x + k * 23 + 23, base - h); ctx.fill(); }
          for (let k = 0; k < 6; k++) { const t2 = (time * 0.5 + k / 6 + hash(i)) % 1; ctx.globalAlpha = 0.08 * (1 - t2); ctx.beginPath(); ctx.arc(x + 55 + t2 * 30, base - h - 52 - t2 * 60, 4 + t2 * 12, 0, 7); ctx.fill(); }
          ctx.globalAlpha = 0.4; ctx.fillStyle = Math.sin(time * 4 + i) > 0.6 ? '#ef4444' : th.top; ctx.fillRect(x + 54, base - h - 52, 2, 2);
        }
        // turning gear
        ctx.save(); ctx.translate(vw * 0.15, vh * 0.3); ctx.rotate(time * 0.4); ctx.globalAlpha = 0.05; ctx.fillStyle = th.acc;
        for (let k = 0; k < 10; k++) { ctx.rotate(Math.PI / 5); ctx.fillRect(-4, -34, 8, 10); }
        ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fill(); ctx.restore();
      } else if (d === 'chain') {
        const start = Math.floor(par / 70) - 1;
        for (let i = start; i < start + vw / 70 + 3; i++) {
          const x = i * 70 - par, y = 40 + Math.sin(i * 1.3) * 20 + Math.sin(time + i) * 3;
          ctx.globalAlpha = 0.2; ctx.strokeStyle = th.acc; ctx.lineWidth = 2;
          ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.PI / 6; ctx[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * 14, y + Math.sin(a) * 14); } ctx.closePath(); ctx.stroke();
          ctx.globalAlpha = 0.12; ctx.beginPath(); ctx.moveTo(x + 14, y); ctx.lineTo(x + 56, 40 + Math.sin((i + 1) * 1.3) * 20); ctx.stroke();
          ctx.globalAlpha = 0.3; ctx.fillStyle = th.top; ctx.font = 'bold 8px monospace'; ctx.textAlign = 'center'; ctx.fillText('#' + ((i * 37 + 100) & 0xfff).toString(16), x, y + 3); ctx.textAlign = 'start';
        }
        const st = Math.floor(par / 50) - 1;
        for (let i = st; i < st + vw / 50 + 3; i++) { const x = i * 50 - par * 0.7, h = 30 + hash(i * 5) * 70; ctx.globalAlpha = 0.12; ctx.fillStyle = hash(i) < 0.5 ? '#22c55e' : '#ef4444'; ctx.fillRect(x, vh - 40 - h, 8, h); ctx.fillRect(x + 3, vh - 48 - h, 2, h + 16); }
      } else if (d === 'towers') {
        const start = Math.floor(par / 130) - 1;
        for (let i = start; i < start + vw / 130 + 3; i++) {
          const x = i * 130 - par, base = vh - 30, h = 110 + hash(i) * 30;
          ctx.globalAlpha = 0.2; ctx.strokeStyle = th.acc; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + 14, base - h); ctx.lineTo(x + 28, base); ctx.stroke();
          for (let k = 1; k < 6; k++) { const y = base - h * k / 6, w = 14 * (1 - k / 6); ctx.beginPath(); ctx.moveTo(x + 14 - w, y); ctx.lineTo(x + 14 + w, y); ctx.stroke(); }
          for (let k = 0; k < 3; k++) { const r = ((time * 30 + k * 20) % 60); ctx.globalAlpha = 0.25 * (1 - r / 60); ctx.beginPath(); ctx.arc(x + 14, base - h, r, -Math.PI * 0.8, -Math.PI * 0.2); ctx.stroke(); }
          ctx.globalAlpha = 0.7; ctx.fillStyle = Math.sin(time * 3 + i) > 0 ? '#ef4444' : '#7f1d1d'; ctx.fillRect(x + 13, base - h - 3, 3, 3);
        }
      } else if (d === 'health') {
        ctx.globalAlpha = 0.35; ctx.strokeStyle = th.top; ctx.lineWidth = 1.5; ctx.beginPath();
        for (let x = 0; x <= vw; x += 3) { const u = (x + par + time * 60) % 160; const y = 55 + (u > 60 && u < 66 ? -22 : u >= 66 && u < 72 ? 16 : u >= 72 && u < 76 ? -6 : 0); ctx[x ? 'lineTo' : 'moveTo'](x, y); }
        ctx.stroke();
        const start = Math.floor(par / 120) - 1;
        for (let i = start; i < start + vw / 120 + 3; i++) {
          const x = i * 120 - par, base = vh - 30;
          ctx.globalAlpha = 0.15; ctx.fillStyle = th.acc; ctx.fillRect(x, base - 90, 80, 90);
          ctx.globalAlpha = 0.4; ctx.fillStyle = '#ef4444'; ctx.fillRect(x + 34, base - 82, 12, 4); ctx.fillRect(x + 38, base - 86, 4, 12);
          ctx.globalAlpha = 0.3; ctx.fillStyle = th.top; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) if (hash(i * 31 + r * 7 + c) < 0.6) ctx.fillRect(x + 6 + c * 12, base - 64 + r * 14, 6, 6);
        }
      } else if (d === 'gov') {
        const start = Math.floor(par / 180) - 1;
        for (let i = start; i < start + vw / 180 + 3; i++) {
          const x = i * 180 - par, base = vh - 30;
          ctx.globalAlpha = 0.16; ctx.fillStyle = th.acc;
          ctx.fillRect(x, base - 70, 150, 70); ctx.fillRect(x + 50, base - 92, 50, 22);
          ctx.beginPath(); ctx.arc(x + 75, base - 92, 26, Math.PI, 0); ctx.fill(); ctx.fillRect(x + 73, base - 128, 4, 12);
          ctx.globalAlpha = 0.3; ctx.fillStyle = th.sky[0]; for (let k = 0; k < 8; k++) ctx.fillRect(x + 8 + k * 18, base - 60, 6, 56);
          ctx.globalAlpha = 0.5; ctx.fillStyle = th.top; ctx.fillRect(x + 77, base - 130 + Math.sin(time * 3 + i), 10, 6);
        }
      }
      ctx.restore();
    },

    ent(ctx, e, s, th, time, L) {
      switch (e.t) {
        case 'chip': if (s.got[e.id]) return; // fall through to drawing
        // eslint-disable-next-line no-fallthrough
        case 'fakechip': {
          if (e.boom) return;
          const bob = Math.round(Math.sin(time * 4 + e.x) * 2);
          const x = e.x, y = e.y + bob;
          const evil = e.t === 'fakechip' && ((time + e.x * 0.01) % 2.2) < 0.18;
          ctx.fillStyle = evil ? '#ff2d55' : '#facc15'; ctx.fillRect(x + 1, y + 1, 6, 6);
          ctx.fillStyle = evil ? '#7f1d1d' : '#854d0e'; ctx.fillRect(x + 3, y + 3, 2, 2);
          ctx.fillStyle = evil ? '#ff2d55' : '#fde68a'; ctx.fillRect(x - 1, y + 2, 1, 1); ctx.fillRect(x - 1, y + 5, 1, 1); ctx.fillRect(x + 8, y + 2, 1, 1); ctx.fillRect(x + 8, y + 5, 1, 1);
          ctx.fillRect(x + 2, y - 1, 1, 1); ctx.fillRect(x + 5, y - 1, 1, 1); ctx.fillRect(x + 2, y + 8, 1, 1); ctx.fillRect(x + 5, y + 8, 1, 1);
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fillRect(x + 1, y + 1, 2, 1);
          return;
        }
        case 'spring': {
          const k = e.k > 0 ? 3 : 0;
          ctx.fillStyle = '#94a3b8'; for (let i = 0; i < 3 - (k ? 1 : 0); i++) ctx.fillRect(e.x + 3, e.y + 1 + k + i * 2, 8, 1);
          ctx.fillStyle = '#f43f5e'; ctx.fillRect(e.x, e.y - 2 + k, 14, 3); ctx.fillStyle = '#64748b'; ctx.fillRect(e.x + 1, e.y + 5, 12, 1);
          return;
        }
        case 'term': {
          const ok = s.answered[e.q];
          ctx.fillStyle = '#334155'; ctx.fillRect(e.x, e.y + 6, 14, 16); ctx.fillStyle = '#1e293b'; ctx.fillRect(e.x + 3, e.y + 18, 8, 4);
          ctx.fillStyle = ok ? '#22c55e' : th.top; ctx.fillRect(e.x + 1, e.y, 12, 10);
          ctx.fillStyle = '#0b1220'; ctx.fillRect(e.x + 2, e.y + 1, 10, 8);
          ctx.fillStyle = ok ? '#22c55e' : th.top;
          if (ok) { ctx.fillRect(e.x + 4, e.y + 5, 1, 1); ctx.fillRect(e.x + 5, e.y + 6, 1, 1); ctx.fillRect(e.x + 6, e.y + 5, 1, 1); ctx.fillRect(e.x + 7, e.y + 4, 1, 1); ctx.fillRect(e.x + 8, e.y + 3, 1, 1); }
          else if ((time * 2 | 0) % 2) { ctx.fillRect(e.x + 5, e.y + 2, 4, 1); ctx.fillRect(e.x + 8, e.y + 3, 1, 2); ctx.fillRect(e.x + 6, e.y + 5, 2, 1); ctx.fillRect(e.x + 6, e.y + 7, 2, 1); }
          if (!ok) { ctx.globalAlpha = 0.25 + 0.15 * Math.sin(time * 5); ctx.fillStyle = th.top; ctx.fillRect(e.x - 2, e.y - 2, 18, 14); ctx.globalAlpha = 1; }
          return;
        }
        case 'gate': {
          if (s.answered[e.q]) return;
          for (let y = e.y; y < e.y + e.h; y += 8) {
            const f = (Math.sin(time * 8 + y * 0.3) + 1) / 2;
            ctx.fillStyle = f > 0.5 ? '#ff5a1f' : '#ff2d55'; ctx.fillRect(e.x + 1, y, 8, 7);
            ctx.fillStyle = '#ffd166'; ctx.fillRect(e.x + 3 + (f * 3 | 0), y + 2, 2, 2);
          }
          ctx.fillStyle = 'rgba(255,60,60,.18)'; ctx.fillRect(e.x - 3, e.y, e.w + 6, e.h);
          return;
        }
        case 'exit': {
          const x = Math.round(e.x), y = e.y;
          ctx.fillStyle = '#0f172a'; ctx.fillRect(x - 2, y - 2, 22, 30);
          ctx.fillStyle = th.top; ctx.fillRect(x - 2, y - 2, 22, 2); ctx.fillRect(x - 2, y - 2, 2, 30); ctx.fillRect(x + 18, y - 2, 2, 30);
          const gl = ctx.createLinearGradient(0, y, 0, y + 28); gl.addColorStop(0, th.acc); gl.addColorStop(1, th.top);
          ctx.globalAlpha = 0.55 + 0.25 * Math.sin(time * 4); ctx.fillStyle = gl; ctx.fillRect(x + 1, y + 1, 16, 27); ctx.globalAlpha = 1;
          ctx.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const py = y + 26 - ((time * 30 + i * 7) % 26); ctx.fillRect(x + 4 + i * 3, py, 1, 2); }
          ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = th.top; ctx.fillText('EXIT', x + 9, y - 5); ctx.textAlign = 'start';
          return;
        }
        case 'bug': case 'dormant': {
          if (!e.alive) { if (e.dt > 0) { ctx.fillStyle = '#7f1d1d'; ctx.fillRect(e.x, e.y + 7, 12, 3); } return; }
          const sleep = e.t === 'dormant' && !e.awake;
          const body = sleep ? '#6b7280' : e.t === 'dormant' ? '#f97316' : '#ef4444';
          const leg = ((time * 12) | 0) % 2;
          ctx.fillStyle = '#111'; if (!sleep) { ctx.fillRect(e.x + 1, e.y + 8 + leg, 2, 2); ctx.fillRect(e.x + 5, e.y + 9 - leg, 2, 2); ctx.fillRect(e.x + 9, e.y + 8 + leg, 2, 2); }
          ctx.fillStyle = body; ctx.fillRect(e.x + 1, e.y + 2, 10, 7); ctx.fillRect(e.x + 3, e.y, 6, 2);
          ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(e.x + 6, e.y + 2, 1, 7);
          const fx = (e.vx || -1) < 0 ? e.x + 2 : e.x + 7;
          ctx.fillStyle = sleep ? '#111' : '#fff'; ctx.fillRect(fx, e.y + 3, 3, sleep ? 1 : 2); if (!sleep) { ctx.fillStyle = '#000'; ctx.fillRect(fx + ((e.vx || -1) < 0 ? 0 : 2), e.y + 4, 1, 1); }
          ctx.fillStyle = body; ctx.fillRect(fx - 1, e.y - 2, 1, 2); ctx.fillRect(fx + 3, e.y - 2, 1, 2);
          if (sleep) { ctx.font = 'bold 7px monospace'; ctx.fillStyle = '#cbd5e1'; ctx.fillText('z', e.x + 11, e.y - 3 - ((time * 6) % 4)); }
          return;
        }
        case 'hook': {
          ctx.fillStyle = '#94a3b8'; ctx.fillRect(e.x + 4, 0, 1, e.y);
          ctx.fillStyle = '#e2e8f0'; ctx.fillRect(e.x + 1, e.y + 1, 8, 6); ctx.fillStyle = '#ef4444'; ctx.fillRect(e.x + 1, e.y + 1, 8, 1);
          ctx.fillStyle = '#475569'; ctx.fillRect(e.x + 2, e.y + 2, 1, 1); ctx.fillRect(e.x + 3, e.y + 3, 1, 1); ctx.fillRect(e.x + 4, e.y + 4, 2, 1); ctx.fillRect(e.x + 6, e.y + 3, 1, 1); ctx.fillRect(e.x + 7, e.y + 2, 1, 1);
          ctx.fillStyle = '#cbd5e1'; ctx.fillRect(e.x + 4, e.y + 7, 1, 3); ctx.fillRect(e.x + 2, e.y + 9, 3, 1); ctx.fillRect(e.x + 2, e.y + 7, 1, 2);
          return;
        }
        case 'laser': {
          ctx.fillStyle = '#475569'; ctx.fillRect(e.x - 4, 0, 12, 6); ctx.fillStyle = e.on === 1 ? '#ff2d55' : e.on ? '#fbbf24' : '#1e293b'; ctx.fillRect(e.x - 1, 4, 6, 3);
          if (e.on === 1) {
            ctx.globalAlpha = 0.35; ctx.fillStyle = '#ff2d55'; ctx.fillRect(e.x - 2, 6, 8, e.h - 6); ctx.globalAlpha = 1;
            ctx.fillStyle = '#ffd1dc'; ctx.fillRect(e.x + 1, 6, 2, e.h - 6);
          } else if (e.on) {
            if (((time * 20) | 0) % 2) { ctx.globalAlpha = 0.5; ctx.fillStyle = '#fbbf24'; ctx.fillRect(e.x + 1, 6, 1, e.h - 6); ctx.globalAlpha = 1; }
          } else { ctx.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 8; y < e.h; y += 6) ctx.fillRect(e.x + 1, y, 1, 2); }
          return;
        }
        case 'plat': {
          const x = Math.round(e.x), y = Math.round(e.y);
          ctx.fillStyle = '#64748b'; ctx.fillRect(x, y, e.w, 6); ctx.fillStyle = th.top; ctx.fillRect(x, y, e.w, 2);
          ctx.fillStyle = '#334155'; ctx.fillRect(x + 4, y + 2, 2, 4); ctx.fillRect(x + e.w - 6, y + 2, 2, 4);
          ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 8, y, 6, 1);
          return;
        }
        case 'drop': {
          if (e.gone) return;
          const x = Math.round(e.x), y = Math.round(e.y);
          ctx.fillStyle = '#f8fafc'; ctx.fillRect(x, y, 8, 7); ctx.fillRect(x + 2, y + 7, 2, 2);
          ctx.fillStyle = '#16a34a'; ctx.fillRect(x + 2, y + 3, 1, 1); ctx.fillRect(x + 3, y + 4, 1, 1); ctx.fillRect(x + 4, y + 3, 1, 1); ctx.fillRect(x + 5, y + 2, 1, 1);
          ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(x + 3, y - 8, 1, 7);
          return;
        }
        case 'debris': this.crate(ctx, e.x, e.y, th); return;
        case 'saw': {
          const cx = e.x + 6, cy = e.y + 6, a = e.rot || e.x / 6;
          ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(e.ax, e.y + 11, e.bx - e.ax + 12, 2);
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
          ctx.fillStyle = '#cbd5e1';
          for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(-2, -5); ctx.lineTo(1, -8); ctx.lineTo(3, -4); ctx.fill(); }
          const mg = ctx.createRadialGradient(-2, -2, 0, 0, 0, 6); mg.addColorStop(0, '#f1f5f9'); mg.addColorStop(1, '#64748b');
          ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, 7); ctx.fill();
          ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, 7); ctx.fill();
          ctx.fillStyle = '#ef4444'; ctx.fillRect(-0.5, -5, 1, 2);
          ctx.restore();
          if (Math.random() < 0.25) this.parts.push({ x: cx - Math.sign(e.vx) * 3, y: e.y + 11, vx: -Math.sign(e.vx) * (30 + Math.random() * 60), vy: -20 - Math.random() * 50, life: 0.25, c: Math.random() < 0.5 ? '#fde047' : '#fb923c', s: 1 });
          return;
        }
        case 'crusher': {
          const sh = e.st === 1 ? (Math.random() - 0.5) * 2 : 0;
          const x = Math.round(e.x + sh), y = Math.round(e.y);
          ctx.fillStyle = '#475569'; ctx.fillRect(x + 6, 0, 4, y);
          ctx.fillStyle = '#334155'; for (let yy = (y % 6); yy < y; yy += 6) ctx.fillRect(x + 6, yy, 4, 2);
          ctx.fillStyle = '#64748b'; ctx.fillRect(x, y, 16, 16);
          ctx.fillStyle = '#94a3b8'; ctx.fillRect(x, y, 16, 3);
          ctx.fillStyle = '#facc15'; for (let k = 0; k < 4; k++) ctx.fillRect(x + k * 4, y + 12, 2, 4);
          ctx.fillStyle = '#111827'; for (let k = 0; k < 4; k++) ctx.fillRect(x + k * 4 + 2, y + 12, 2, 4);
          ctx.fillStyle = e.st === 1 ? '#ef4444' : e.st === 0 ? '#22c55e' : '#f59e0b'; ctx.fillRect(x + 6, y + 5, 4, 3);
          ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x + 14, y + 3, 2, 9);
          if (e.st === 0) { ctx.globalAlpha = 0.12; ctx.fillStyle = '#ef4444'; ctx.fillRect(x, y + 16, 16, e.yb - e.y0); ctx.globalAlpha = 1; }
          return;
        }
        case 'kill': {
          const on = s.flags.kill;
          ctx.fillStyle = '#334155'; ctx.fillRect(e.x - 2, e.y + 6, 16, 6);
          ctx.fillStyle = on ? '#22c55e' : '#ef4444'; ctx.fillRect(e.x + 1, e.y + (on ? 4 : 1), 10, on ? 2 : 5);
          ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = on ? '#22c55e' : '#fde68a';
          ctx.fillText(on ? 'STOPPED' : (extraLabel || 'STOP'), e.x + 6, e.y - 6 - (on ? 0 : Math.abs(Math.sin(time * 4)) * 3)); ctx.textAlign = 'start';
          return;
        }
      }
    },

    chase(ctx, e, vh, time, cam, camY) {
      const x = e.x;
      const left = cam - 20;
      if (x < left) return;
      ctx.globalAlpha = e.on === 2 ? 0.35 : 0.9;
      ctx.fillStyle = '#7f1d1d'; ctx.fillRect(left, camY, x - left, vh);
      for (let y = camY - (camY % 6); y < camY + vh; y += 6) {
        const w = 4 + Math.abs(Math.sin(y * 0.7 + time * 9)) * 14;
        ctx.fillStyle = (y / 6 | 0) % 3 === 0 ? '#ff2d55' : (y / 6 | 0) % 3 === 1 ? '#ff6b3d' : '#450a0a';
        ctx.fillRect(x - 2, y, w, 6);
      }
      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 8px monospace';
      for (let i = 0; i < 6; i++) ctx.fillText(((time * 7 + i) | 0) % 2 ? '01' : '10', x - 24 - (i % 2) * 12, camY + 20 + i * 34);
      ctx.globalAlpha = 1;
    },

    player(ctx, p, time, fxScarf) {
      const x = Math.round(p.x), y = Math.round(p.y);
      const running = p.onGround && Math.abs(p.vx) > 20;
      const ph = running ? ((time * 14) | 0) % 4 : 0;
      let sqx = 1, sqy = 1;
      if (p.land > 0) { sqx = 1.2; sqy = 0.82; } else if (!p.onGround && p.vy < -100) { sqx = 0.88; sqy = 1.12; }
      ctx.save();
      ctx.translate(x + 5, y + 14);
      ctx.scale(sqx * p.face, sqy);
      // scarf (the flowing tail comes from the physics layer when it is running)
      const wave = Math.sin(time * 18) * 1.5;
      ctx.fillStyle = '#ff7a1a';
      ctx.fillRect(-6, -9, 7, 2);
      if (!fxScarf) { ctx.fillRect(-9, -9 + wave * 0.5, 4, 2); ctx.fillRect(-12, -8 + wave, 3, 2); }
      // back arm swings opposite the legs
      const sw = running ? Math.sin(time * 28) * 2 : !p.onGround ? -2 : 0;
      ctx.fillStyle = '#0f766e'; ctx.fillRect(-6 - sw * 0.5, -8 + Math.abs(sw) * 0.3, 2, 5);
      // legs
      ctx.fillStyle = '#1e293b';
      if (!p.onGround) { ctx.fillRect(-4, -3, 3, 3); ctx.fillRect(1, -4, 3, 3); }
      else if (running) { const a = ph % 2 ? 1 : -1; ctx.fillRect(-4 + a, -3, 3, 3); ctx.fillRect(1 - a, -3, 3, 3); }
      else { ctx.fillRect(-4, -3, 3, 3); ctx.fillRect(1, -3, 3, 3); }
      // body
      ctx.fillStyle = '#14b8a6'; ctx.fillRect(-5, -9, 10, 7);
      ctx.fillStyle = '#0f766e'; ctx.fillRect(-5, -4, 10, 2);
      ctx.fillStyle = '#facc15'; ctx.fillRect(1, -8, 2, 2);
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-5, -9, 10, 1);
      // front arm
      ctx.fillStyle = '#2dd4bf'; ctx.fillRect(3 + sw * 0.5, -8 + Math.abs(sw) * 0.3 - (!p.onGround ? 3 : 0), 2, 5);
      // head
      const bob = running && ph % 2 ? -1 : 0;
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-5, -16 + bob, 10, 7);
      ctx.fillStyle = '#0f172a'; ctx.fillRect(-2, -14 + bob, 7, 3);
      const blink = (time % 3.2) < 0.12;
      ctx.fillStyle = '#5eead4'; if (!blink) { ctx.fillRect(0, -13 + bob, 1, 1); ctx.fillRect(3, -13 + bob, 1, 1); }
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-4, -18 + bob, 1, 2); ctx.fillStyle = '#ff7a1a'; ctx.fillRect(-4, -19 + bob, 1, 1);
      ctx.restore();
    },
  };
  let extraLabel = '';
  R.setKillLabel = (t) => { extraLabel = t; };
  window.Render = R;
})();
