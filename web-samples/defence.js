{
const { $, esc, toast, sfx, person, HINT, starsHTML } = KIT;
const W = 480, H = 300;
const PATH = [[0, 60], [120, 60], [120, 200], [260, 200], [260, 90], [380, 90], [380, 230], [440, 230]];
const SLOTS = [[70, 100], [165, 100], [80, 170], [200, 150], [190, 245], [305, 150], [320, 45], [425, 160], [335, 262]];
const TW = {
  filter: { n: 'Traffic filter', cost: 40, col: '#2fb8a3', d: 'Zaps the nearest bot. Works on everything.', range: 70, rate: .45, dmg: 1 },
  slow: { n: 'Rate limiter', cost: 30, col: '#8ecae6', d: 'Slows every bot in range by half.', range: 62, rate: 0, dmg: 0 },
  fix: { n: 'Password fixer', cost: 60, col: '#ffd166', d: 'Changes a camera or router\'s default password so it leaves. Only dents recorders and the big flood.', range: 66, rate: 1.5, dmg: 0 }
};
const EN = { cam: { hp: 3, sp: 46, r: 7 }, rtr: { hp: 5, sp: 38, r: 8 }, dvr: { hp: 9, sp: 28, r: 10 }, boss: { hp: 120, sp: 14, r: 22 } };
const WAVES = [
  { n: 'Wave 1: cameras with factory passwords', list: [['cam', 8, .9]] },
  { n: 'Wave 2: home routers join in', list: [['cam', 10, .55], ['rtr', 7, .7]] },
  { n: 'Wave 3: video recorders', list: [['rtr', 10, .5], ['dvr', 6, .9]] },
  { n: 'Wave 4: the swarm grows', list: [['cam', 18, .28], ['dvr', 8, .7], ['rtr', 8, .4]] },
  { n: 'Final wave: the 21 October flood', list: [['boss', 1, 0], ['cam', 18, .4], ['rtr', 10, .5], ['dvr', 4, .8]] }
];
const QUIZ = [
  { q: 'How did Mirai take over devices?', o: ['Factory default usernames and passwords', 'A flaw in Windows file sharing', 'Phishing emails to owners'], a: 0 },
  { q: 'What did Dyn do for websites?', o: ['Told browsers where websites live (DNS)', 'Stored their customer passwords', 'Sold their advertising'], a: 0 },
  { q: 'What kind of devices made up most of the botnet?', o: ['Cameras, video recorders and routers', 'Office laptops', 'Game consoles'], a: 0 },
  { q: 'What protects devices from bots like Mirai?', o: ['Change default passwords and keep devices updated', 'Turn up screen brightness', 'Use a longer Wi-Fi name'], a: 0 }
];
let S, root, cv, cx, raf, last;
const segs = (() => { const a = []; let tot = 0; for (let i = 0; i < PATH.length - 1; i++) { const [x1, y1] = PATH[i], [x2, y2] = PATH[i + 1], l = Math.hypot(x2 - x1, y2 - y1); a.push({ x1, y1, x2, y2, l, s: tot }); tot += l; } a.tot = tot; return a; })();
function posAt(d) { for (const s of segs) if (d <= s.s + s.l) { const f = (d - s.s) / s.l; return [s.x1 + (s.x2 - s.x1) * f, s.y1 + (s.y2 - s.y1) * f]; } return PATH[PATH.length - 1]; }
function newState() { return { money: 110, core: 20, wave: 0, running: false, en: [], tw: {}, shots: [], parts: [], queue: [], t: 0, sel: null, quizDone: 0, speed: 1, kills: 0, over: false }; }
function startWave() {
  if (S.running || S.wave >= WAVES.length) return;
  const w = WAVES[S.wave]; let t = 0;
  S.queue = [];
  w.list.forEach(([k, n, gap]) => { for (let i = 0; i < n; i++) { S.queue.push({ k, at: t }); t += gap; } t += .8; });
  S.queue.sort((a, b) => a.at - b.at);
  S.wt = 0; S.running = true; sfx.alarm(); toast(w.n, 'bad'); ui();
}
function update(dt) {
  if (S.over) return;
  if (S.running) {
    S.wt += dt;
    while (S.queue.length && S.queue[0].at <= S.wt) { const q = S.queue.shift(), e = EN[q.k]; S.en.push({ k: q.k, hp: e.hp, max: e.hp, d: 0, sp: e.sp, r: e.r, id: Math.random(), freed: 0 }); }
  }
  for (const e of S.en) {
    if (e.freed) { e.freed -= dt; continue; }
    let slow = 1;
    for (const [i, t] of Object.entries(S.tw)) if (t.k === 'slow') { const [x, y] = SLOTS[i], [ex, ey] = posAt(e.d); if (Math.hypot(ex - x, ey - y) < TW.slow.range * (1 + .25 * (t.lv - 1))) slow = Math.min(slow, t.lv > 1 ? .4 : .5); }
    e.d += e.sp * slow * dt;
    if (e.d >= segs.tot) { e.gone = 1; S.core -= e.k === 'boss' ? 10 : 1; sfx.bad(); burst(...PATH[PATH.length - 1], '#ff5d6c', 8); }
  }
  for (const [i, t] of Object.entries(S.tw)) {
    const T = TW[t.k]; if (!T.rate) continue;
    t.cd -= dt; const [x, y] = SLOTS[i], R = T.range * (1 + .2 * (t.lv - 1));
    const tgt = S.en.filter(e => !e.gone && !e.freed && Math.hypot(posAt(e.d)[0] - x, posAt(e.d)[1] - y) < R).sort((a, b) => b.d - a.d)[0];
    if (tgt) { const [ex, ey] = posAt(tgt.d); t.ang = Math.atan2(ey - y, ex - x); }
    if (!tgt || t.cd > 0) continue;
    t.cd = T.rate / (1 + .5 * (t.lv - 1));
    const [ex, ey] = posAt(tgt.d);
    if (t.k === 'fix') {
      S.shots.push({ x, y, ex, ey, c: '#ffd166', life: .25, key: 1 });
      if (tgt.k === 'boss' || tgt.k === 'dvr') hit(tgt, 2 * t.lv); else { tgt.freed = 1.2; tgt.gone = 0; S.kills++; S.money += 3; KIT.beep(990, .07, 'triangle', .04); tgt.gone = 1; burst(ex, ey, '#5fd08a', 6); }
    } else { S.shots.push({ x, y, ex, ey, c: T.col, life: .12 }); hit(tgt, T.dmg * t.lv); }
  }
  S.en = S.en.filter(e => !e.gone || e.freed > 0);
  for (const s of S.shots) s.life -= dt; S.shots = S.shots.filter(s => s.life > 0);
  for (const p of S.parts) { p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; if (p.y > H - 4) { p.y = H - 4; p.vy *= -.45; p.vx *= .7; } } S.parts = S.parts.filter(p => p.life > 0);
  if (S.core <= 0) { S.core = 0; return end(false); }
  if (S.running && !S.queue.length && !S.en.some(e => !e.freed || e.freed > 0)) { S.running = false; S.wave++; if (S.wave >= WAVES.length) return end(true); quiz(); }
  if (Math.floor(S.t * 4) !== Math.floor((S.t + dt) * 4)) hud();
}
function hit(e, dmg) { e.hp -= dmg; KIT.beep(300 + Math.random() * 200, .03, 'square', .015); if (e.hp <= 0 && !e.gone) { e.gone = 1; S.kills++; S.money += e.k === 'boss' ? 40 : 3; const [x, y] = posAt(e.d); burst(x, y, e.k === 'boss' ? '#ff7a3d' : '#c9d1c8', e.k === 'boss' ? 40 : 10); if (e.k === 'boss') { sfx.good(); toast('The flood broke apart! The name servers held.', 'good'); } } }
function burst(x, y, c, n) { for (let i = 0; i < n; i++) S.parts.push({ x, y, vx: (Math.random() - .5) * 160, vy: -Math.random() * 160 - 20, c, life: 1 + Math.random() * .8, s: 2 + Math.random() * 3 }); }
function draw() {
  const g = cx; g.clearRect(0, 0, W, H);
  g.fillStyle = '#13221c'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(95,208,138,.05)'; g.fillRect((i * 97) % W, (i * 53) % H, 2, 2); }
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#2a4536'; g.lineWidth = 30; g.beginPath(); PATH.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.strokeStyle = '#33503f'; g.lineWidth = 22; g.stroke();
  g.setLineDash([6, 10]); g.lineDashOffset = -S.t * 30; g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.stroke(); g.setLineDash([]);
  // core: DNS servers
  g.save(); g.translate(452, 230); g.fillStyle = '#1e3338'; g.strokeStyle = S.core < 8 ? '#ff5d6c' : '#ffd166'; g.lineWidth = 3; g.beginPath(); g.roundRect(-20, -40, 40, 64, 6); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { g.fillStyle = '#22363d'; g.fillRect(-14, -34 + i * 14, 28, 9); g.fillStyle = (Math.floor(S.t * 3 + i) % 2) ? '#5fd08a' : '#2c4a50'; g.fillRect(8, -31 + i * 14, 4, 3); }
  g.fillStyle = '#e9f1ec'; g.font = '600 10px IBM Plex Sans, sans-serif'; g.textAlign = 'center'; g.fillText('Dyn DNS', 0, 38); g.restore();
  // slots and towers
  SLOTS.forEach(([x, y], i) => {
    const t = S.tw[i];
    if (!t) { g.strokeStyle = S.sel === i ? '#ffd166' : 'rgba(233,241,236,.35)'; g.lineWidth = 2; g.setLineDash([4, 4]); g.beginPath(); g.arc(x, y, 15 + (S.sel === i ? Math.sin(S.t * 6) * 2 : 0), 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(233,241,236,.5)'; g.font = '16px sans-serif'; g.textAlign = 'center'; g.fillText('+', x, y + 5); return; }
    const T = TW[t.k];
    if (S.sel === i) { g.fillStyle = 'rgba(255,209,102,.08)'; g.beginPath(); g.arc(x, y, T.range * (1 + .2 * (t.lv - 1)), 0, 7); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x, y + 12, 16, 5, 0, 0, 7); g.fill();
    g.fillStyle = '#3d5a80'; g.beginPath(); g.roundRect(x - 13, y - 6, 26, 18, 4); g.fill();
    g.save(); g.translate(x, y - 4);
    if (t.k === 'filter') { g.rotate(t.ang || 0); g.fillStyle = T.col; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.fillStyle = '#0f1b1e'; g.fillRect(4, -3, 14, 6); }
    else if (t.k === 'slow') { const p = (S.t % 1.2) / 1.2; g.strokeStyle = `rgba(142,202,230,${1 - p})`; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 8 + p * 30, 0, 7); g.stroke(); g.fillStyle = T.col; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.fillStyle = '#0f1b1e'; g.fillRect(-1.5, -6, 3, 7); g.fillRect(-1.5, -1, 6, 3); }
    else { g.fillStyle = T.col; g.beginPath(); g.arc(0, 0, 10, 0, 7); g.fill(); g.strokeStyle = '#0f1b1e'; g.lineWidth = 2.5; g.beginPath(); g.arc(-3, -1, 3.5, 0, 7); g.moveTo(0, -1); g.lineTo(7, -1); g.lineTo(7, 3); g.stroke(); }
    g.restore();
    for (let l = 0; l < t.lv; l++) { g.fillStyle = '#ffd166'; g.fillRect(x - 8 + l * 7, y + 14, 5, 3); }
  });
  // enemies
  for (const e of S.en) {
    const [x, y] = posAt(e.d), b = Math.sin(S.t * 10 + e.id * 9) * 1.5;
    g.save(); g.translate(x, y + b);
    if (e.freed) { g.globalAlpha = Math.max(0, e.freed / 1.2); g.translate(0, -(1.2 - e.freed) * 30); }
    if (e.k === 'boss') {
      for (let i = 0; i < 9; i++) { const a = S.t * 1.5 + i * .7, r = 14 + Math.sin(S.t * 3 + i) * 4; g.fillStyle = i % 2 ? '#ff5d6c' : '#ff7a3d'; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r * .7, 9, 0, 7); g.fill(); }
      g.fillStyle = '#fff'; g.font = '700 10px sans-serif'; g.textAlign = 'center'; g.fillText('FLOOD', 0, 4);
    } else {
      const c = e.freed ? '#5fd08a' : '#c9d1c8';
      if (e.k === 'cam') { g.fillStyle = c; g.beginPath(); g.roundRect(-7, -5, 14, 10, 2); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(3, 0, 3.5, 0, 7); g.fill(); g.fillStyle = (Math.floor(S.t * 4 + e.id * 10) % 2) ? '#ff5d6c' : '#5a1f27'; g.beginPath(); g.arc(-4, -2.5, 1.4, 0, 7); g.fill(); }
      else if (e.k === 'rtr') { g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-5, -4); g.lineTo(-7 + Math.sin(S.t * 8) * 2, -12); g.moveTo(5, -4); g.lineTo(7 - Math.sin(S.t * 8) * 2, -12); g.stroke(); g.fillStyle = '#2b2d42'; g.beginPath(); g.roundRect(-8, -4, 16, 9, 2); g.fill(); g.fillStyle = e.freed ? '#5fd08a' : '#ff5d6c'; g.fillRect(-5, -1, 2, 2); g.fillRect(-1, -1, 2, 2); }
      else { g.fillStyle = '#3a3a3a'; g.beginPath(); g.roundRect(-10, -6, 20, 12, 2); g.fill(); g.fillStyle = e.freed ? '#5fd08a' : '#ff5d6c'; g.font = '700 7px sans-serif'; g.textAlign = 'center'; g.fillText('REC', 0, 3); }
    }
    if (!e.freed && e.hp < e.max) { g.fillStyle = '#2c4a50'; g.fillRect(-10, -e.r - 8, 20, 3); g.fillStyle = '#ff5d6c'; g.fillRect(-10, -e.r - 8, 20 * e.hp / e.max, 3); }
    g.restore();
  }
  for (const s of S.shots) { g.strokeStyle = s.c; g.lineWidth = s.key ? 2.5 : 2; g.globalAlpha = Math.min(1, s.life * 8); g.beginPath(); g.moveTo(s.x, s.y - 4); g.lineTo(s.ex, s.ey); g.stroke(); g.globalAlpha = 1; }
  for (const p of S.parts) { g.globalAlpha = Math.min(1, p.life); g.fillStyle = p.c; g.fillRect(p.x, p.y, p.s, p.s); } g.globalAlpha = 1;
}
function loop(ts) {
  const dt = Math.min(.05, (ts - (last || ts)) / 1000) * S.speed; last = ts;
  if (!S.paused) { S.t += dt; update(dt); }
  draw(); raf = requestAnimationFrame(loop);
}
function setHints() {
  const n = Object.keys(S.tw).length;
  HINT.set('ff', []);
  HINT.steps = [
    'The bots are cheap devices still using their factory password. Defences near bends hit them for longer.',
    !n ? 'Tap the dashed circle at the first bend (top left) and build a Password fixer.' : S.wave >= 3 ? 'The final flood cannot be fixed with a password. Put Traffic filters near the name servers on the right.' : 'Add a Rate limiter just before your fixer so bots stay in range longer, then a Traffic filter.',
    'Build a Password fixer at the top left bend, a Rate limiter beside it, Traffic filters along the middle, and upgrade two filters near the name servers before the final wave.'
  ];
}
function hud() {
  const h = root.querySelector('#hud'); if (!h) return;
  h.innerHTML = `<span>Budget <b style="color:var(--gold)">$${S.money}</b></span><span>Name servers <b style="color:${S.core < 8 ? 'var(--bad)' : 'var(--ok)'}">${S.core}/20</b></span><span>${S.running ? 'Wave ' + (S.wave + 1) + ' of 5' : S.wave < 5 ? 'Next: wave ' + (S.wave + 1) : ''}</span><span>Bots stopped ${S.kills}</span>`;
}
function ui() {
  setHints();
  const p = root.querySelector('#panel'); if (!p) return;
  const i = S.sel, t = i != null ? S.tw[i] : null;
  if (i == null) p.innerHTML = `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn" id="wv" ${S.running ? 'disabled' : ''}>${S.running ? 'Wave in progress…' : S.wave ? 'Send next wave' : 'Send first wave'}</button><button class="btn alt" id="sp">Speed ×${S.speed}</button><span class="sub">Tap a dashed circle to build. Tap a defence to upgrade it.</span></div>`;
  else if (!t) p.innerHTML = `<b>Build here</b><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-top:8px">${Object.entries(TW).map(([k, T]) => `<button class="btn alt" data-b="${k}" ${S.money < T.cost ? 'disabled' : ''} style="text-align:left;border-left:5px solid ${T.col}"><b>${T.n}</b> <span style="color:var(--gold)">$${T.cost}</span><span style="display:block;font-size:12.5px;color:var(--mut)">${T.d}</span></button>`).join('')}</div><button class="btn alt" id="cl" style="margin-top:8px">Cancel</button>`;
  else { const T = TW[t.k], up = Math.round(T.cost * .75 * t.lv); p.innerHTML = `<b>${T.n}</b> <span class="tag">Level ${t.lv}</span><p class="sub" style="margin:4px 0 8px">${T.d}</p><div style="display:flex;gap:8px;flex-wrap:wrap">${t.lv < 3 ? `<button class="btn" id="up" ${S.money < up ? 'disabled' : ''}>Upgrade $${up}</button>` : ''}<button class="btn alt" id="sl">Sell for $${Math.round(T.cost / 2)}</button><button class="btn alt" id="cl">Close</button></div>`; }
  const q = id => root.querySelector(id);
  if (q('#wv')) q('#wv').onclick = () => { sfx.tap(); startWave(); };
  if (q('#sp')) q('#sp').onclick = () => { S.speed = S.speed === 1 ? 2 : 1; ui(); };
  if (q('#cl')) q('#cl').onclick = () => { S.sel = null; ui(); };
  root.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const T = TW[b.dataset.b]; if (S.money < T.cost) return; S.money -= T.cost; S.tw[i] = { k: b.dataset.b, lv: 1, cd: 0 }; sfx.good(); S.sel = null; hud(); ui(); });
  if (q('#up')) q('#up').onclick = () => { const up = Math.round(TW[t.k].cost * .75 * t.lv); if (S.money < up) return; S.money -= up; t.lv++; sfx.good(); hud(); ui(); };
  if (q('#sl')) q('#sl').onclick = () => { S.money += Math.round(TW[t.k].cost / 2); delete S.tw[i]; S.sel = null; sfx.tap(); hud(); ui(); };
  hud();
}
function quiz() {
  const Q0 = QUIZ[S.quizDone % QUIZ.length], ord = [0, 1, 2].sort(() => Math.random() - .5);
  const Q = { q: Q0.q, o: ord.map(k => Q0.o[k]), a: ord.indexOf(Q0.a) }; S.paused = true; hud();
  HINT.set('quiz' + S.wave, ['Think back to the briefing about the attack.', 'The answer is about how cheap home devices were left.', 'The right answer is: ' + Q.o[Q.a] + '.']);
  const p = root.querySelector('#panel');
  p.innerHTML = `<b style="color:var(--gold)">Intel check: right answer earns $40</b><h3 style="font-size:19px;margin:6px 0 10px">${esc(Q.q)}</h3><div style="display:grid;gap:8px">${Q.o.map((o, k) => `<button class="btn alt" data-q="${k}" style="text-align:left">${esc(o)}</button>`).join('')}</div>`;
  p.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
    const ok = +b.dataset.q === Q.a; S.quizDone++; S.paused = false;
    if (ok) { S.money += 40; sfx.good(); toast('Correct! +$40', 'good'); } else { HINT.wrong(); sfx.bad(); toast('Not quite. It was: ' + Q.o[Q.a], 'bad'); }
    ui();
  });
}
function end(win) {
  S.over = true;
  setTimeout(() => {
    cancelAnimationFrame(raf);
    HINT.set('end', ['Game over. Try another sample from the list.', 'Use All samples at the top.', 'Tap All samples.']);
    const stars = win ? (S.core >= 15 ? 3 : S.core >= 8 ? 2 : 1) - (HINT.usedAnswer && S.core >= 15 ? 1 : 0) : 0;
    root.innerHTML = `<div class="top">${KIT.back()}<h2>Firewall Frontier</h2></div>
    <div class="panel" style="text-align:center">${starsHTML(stars)}<h3 style="font-size:24px;margin:6px 0">${win ? 'The name servers stayed up' : 'The name servers went down'}</h3><p class="sub">${S.kills} bots stopped · servers at ${S.core}/20</p></div>
    <div class="panel" style="margin-top:10px"><b>What really happened: Mirai, 2016</b>
    <p>Mirai scanned the internet for cameras, video recorders and routers that still used factory usernames and passwords, and took over hundreds of thousands of them. On 21 October 2016 it flooded Dyn, a company whose servers tell browsers where websites live.</p>
    <p>For hours, many people in the US and Europe could not reach sites like Twitter, Netflix, Reddit and GitHub. The three young people who wrote Mirai later pleaded guilty in US court.</p>
    <p><b>Lesson:</b> change default passwords on every device, and keep devices updated.</p>
    ${KIT.back()} <button class="btn" id="again">Play again</button></div>`;
    $('#again').onclick = () => start(root);
  }, 1200);
}
function brief() {
  HINT.set('brief', ['Read the briefing, then defend.', 'Tap Defend the network.', 'Tap Defend the network.']);
  root.innerHTML = `<div class="top">${KIT.back()}<h2>Firewall Frontier</h2><span class="tag">21 Oct 2016</span></div>
  <div class="panel"><div class="dlg"><div class="who talk">${person({ shirt: '#ffd166', hair: '#6b4f3a', mood: 'worried' })}</div><div class="bubble"><b>Theo, network engineer at the DNS company</b>Hundreds of thousands of hacked cameras and routers are heading for our name servers. Every device still uses the password it left the factory with. If our servers fall, half the internet can't find its websites!</div></div>
  <button class="btn" id="go" style="margin-top:12px">Defend the network</button></div>`;
  setTimeout(() => { const t = root.querySelector('.talk'); if (t) t.classList.remove('talk'); }, 2500);
  $('#go').onclick = () => { sfx.good(); game(); };
}
function game() {
  root.innerHTML = `<div class="top">${KIT.back()}<h2>Firewall Frontier</h2></div>
    <div id="hud" class="panel" style="display:flex;gap:14px;flex-wrap:wrap;padding:8px 12px"></div>
    <div class="panel" style="padding:6px;margin-top:8px"><canvas id="cv" style="width:100%;max-width:112vh;margin:0 auto;display:block;border-radius:10px;touch-action:manipulation" aria-label="Network map with defences and bots"></canvas></div>
    <div id="panel" class="panel" style="margin-top:8px"></div>`;
  cv = root.querySelector('#cv'); const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = W * dpr; cv.height = H * dpr; cx = cv.getContext('2d'); cx.scale(dpr, dpr);
  cv.onclick = ev => {
    const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * W, y = (ev.clientY - r.top) / r.height * H;
    const i = SLOTS.findIndex(([sx, sy]) => Math.hypot(sx - x, sy - y) < 24);
    if (i < 0 || S.paused) return; sfx.tap(); S.sel = S.sel === i ? null : i; ui();
  };
  ui(); last = 0; raf = requestAnimationFrame(loop);
}
function start(r) { root = r; cancelAnimationFrame(raf); HINT.reset(); S = newState(); brief(); }
GAMES['firewall-frontier'] = { start, stop() { cancelAnimationFrame(raf); }, _s: () => S, _build: (i, k) => { S.tw[i] = { k, lv: 1, cd: 0 }; }, _wave: () => startWave() };
}
