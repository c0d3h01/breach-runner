// Breach Runner SOC edition: screens, input, game loop, saves, triage drill and incident reports.
(function () {
  'use strict';
  const Sim = window.Sim, R = window.Render, Sfx = window.Sfx, CASES = window.CASES, SOC = window.SOC;
  const VH = 200;
  const $ = (id) => document.getElementById(id);
  const cv = $('cv'), ctx = cv.getContext('2d');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- save ----------
  const KEY = 'breach_runner_save_v1';
  let save = { done: {}, sfx: true, music: true, lefty: false, big: false, glow: true, crt: false, triage: { right: 0, total: 0 }, assistOk: true };
  function load() {
    let raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { /* storage may be blocked */ }
    if (!raw && window.AndroidSave) try { raw = window.AndroidSave.load(); } catch (e) { /* bridge missing */ }
    if (raw) try { save = Object.assign(save, JSON.parse(raw)); } catch (e) { /* corrupt save: start fresh */ }
  }
  function persist() {
    const raw = JSON.stringify(save);
    try { localStorage.setItem(KEY, raw); } catch (e) { /* ignore */ }
    if (window.AndroidSave) try { window.AndroidSave.save(raw); } catch (e) { /* ignore */ }
  }
  load();
  Sfx.sfxOn = save.sfx; Sfx.musicOn = save.music;

  // ---------- canvas ----------
  let vw = 480, scale = 1, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    const w = window.innerWidth, h = window.innerHeight;
    scale = h / VH; vw = w / scale;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    ctx.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }
  window.addEventListener('resize', resize); resize();

  // ---------- input ----------
  const inp = { left: false, right: false, jump: false };
  const keys = {};
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true; syncKeys();
    if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'paused') resume(); }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; syncKeys(); });
  let padL = false, padR = false, padJ = false;
  function syncKeys() {
    inp.left = padL || keys.ArrowLeft || keys.KeyA;
    inp.right = padR || keys.ArrowRight || keys.KeyD;
    inp.jump = padJ || keys.Space || keys.ArrowUp || keys.KeyW || keys.KeyZ;
  }
  const dpad = $('dpad'), jb = $('jumpBtn');
  const dPointers = new Map();
  function dpadUpdate() {
    padL = false; padR = false;
    const r = dpad.getBoundingClientRect(), mid = r.left + r.width / 2;
    for (const x of dPointers.values()) { if (x < mid - 4) padL = true; else if (x > mid + 4) padR = true; }
    dpad.querySelector('.l').classList.toggle('on', padL); dpad.querySelector('.r').classList.toggle('on', padR);
    syncKeys();
  }
  dpad.addEventListener('pointerdown', (e) => { e.preventDefault(); dpad.setPointerCapture(e.pointerId); dPointers.set(e.pointerId, e.clientX); dpadUpdate(); Sfx.unlock(); });
  dpad.addEventListener('pointermove', (e) => { if (dPointers.has(e.pointerId)) { dPointers.set(e.pointerId, e.clientX); dpadUpdate(); } });
  const dEnd = (e) => { dPointers.delete(e.pointerId); dpadUpdate(); };
  dpad.addEventListener('pointerup', dEnd); dpad.addEventListener('pointercancel', dEnd);
  const jPointers = new Set();
  jb.addEventListener('pointerdown', (e) => { e.preventDefault(); jb.setPointerCapture(e.pointerId); jPointers.add(e.pointerId); padJ = true; jb.classList.add('on'); syncKeys(); Sfx.unlock(); });
  const jEnd = (e) => { jPointers.delete(e.pointerId); padJ = jPointers.size > 0; jb.classList.toggle('on', padJ); syncKeys(); };
  jb.addEventListener('pointerup', jEnd); jb.addEventListener('pointercancel', jEnd);
  function clearInput() { dPointers.clear(); jPointers.clear(); padL = padR = padJ = false; for (const k in keys) keys[k] = false; dpadUpdate(); jb.classList.remove('on'); }
  function applyLook() { document.body.classList.toggle('crt', !!save.crt); }
  function applyPadPrefs() { $('pad').classList.toggle('lefty', !!save.lefty); $('pad').classList.toggle('big', !!save.big); }
  applyPadPrefs();

  // ---------- screens ----------
  let mode = 'title';
  function show(name) {
    document.querySelectorAll('.scr').forEach((s) => s.classList.toggle('on', s.id === 'scr-' + name));
    if (name === 'map') renderMap();
    if (name === 'files') renderFiles();
    if (name === 'settings') renderSettings();
    if (name) { mode = 'menu'; $('hud').hidden = true; $('pad').hidden = true; }
  }
  document.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { Sfx.play('tap'); show(b.dataset.go); if (b.dataset.go === 'title') mode = 'title'; }));
  $('bPlay').onclick = () => { Sfx.unlock(); Sfx.play('tap'); if (Sfx.musicOn) Sfx.music(0); show('map'); };
  $('bFiles').onclick = () => { Sfx.play('tap'); show('files'); };
  $('bSettings').onclick = () => { Sfx.play('tap'); show('settings'); };

  const tierOf = (c) => c.tier;
  function starsOf(c) { const d = save.done[c.id]; return d ? d.stars : 0; }
  const TIERS = ['Training', 'Easy', 'Medium', 'Advanced', 'Expert'];
  const inTier = (t) => CASES.filter((c) => c.tier === t);
  const doneIn = (t) => inTier(t).filter((c) => save.done[c.id]).length;
  // A tier opens once 5 cases of the tier before it are closed (Easy opens after Training).
  // Inside an open tier you can pick from the next 3 unsolved cases, so you are never stuck on one.
  function tierOpen(t) {
    const k = TIERS.indexOf(t);
    if (k <= 0) return true;
    const prev = TIERS[k - 1];
    return doneIn(prev) >= Math.min(5, inTier(prev).length);
  }
  function unlocked(i) {
    const c = CASES[i];
    if (i === 0 || save.done[c.id]) return true;
    if (!tierOpen(c.tier)) return false;
    return inTier(c.tier).indexOf(c) < doneIn(c.tier) + 3;
  }
  const musicOf = (c) => (c.tier === 'Advanced' || c.tier === 'Expert' ? 2 : c.tier === 'Medium' ? 1 : 0);
  function renderMap() {
    const tiers = TIERS;
    let total = 0;
    const next = CASES.findIndex((c, i) => unlocked(i) && !save.done[c.id]);
    $('mapList').innerHTML = tiers.map((t) => {
      const items = CASES.map((c, i) => ({ c, i })).filter((x) => tierOf(x.c) === t);
      const need = tierOpen(t) ? '' : ` · close 5 ${TIERS[TIERS.indexOf(t) - 1]} cases to open`;
      return `<div class="tier"><h3>${t} <small>${items.length} case${items.length > 1 ? 's' : ''} · ${doneIn(t)} closed${need}</small></h3><div class="cards">${items.map(({ c, i }) => {
        const st = starsOf(c); total += st;
        const lock = !unlocked(i);
        const col = (R.THEMES[c.theme] || R.THEMES.train).top;
        return `<button class="case${lock ? ' lock' : ''}${i === next ? ' next' : ''}" data-i="${i}" ${lock ? 'disabled' : ''}>
          <span class="n">${i === 0 ? 'TRAINING' : 'CASE ' + i} · ${esc(c.year)}</span>
          <span class="t">${lock ? '🔒 ' : ''}${esc(c.title)}</span>
          <span class="o">${esc(c.org)} · ${esc(c.attack)}</span>
          <span class="st">${'★'.repeat(st)}${'<span style="opacity:.25">★</span>'.repeat(3 - st)}</span>
          <span class="bar2" style="background:${col}"></span></button>`;
      }).join('')}</div></div>`;
    }).join('');
    $('mapStars').textContent = '★ ' + total + ' / ' + CASES.length * 3;
    $('mapList').querySelectorAll('.case').forEach((b) => b.onclick = () => { Sfx.play('tap'); openBrief(+b.dataset.i); });
    const nb = $('mapList').querySelector('.next'); if (nb) setTimeout(() => nb.scrollIntoView({ block: 'nearest' }), 30);
  }

  let cur = 0;
  function openBrief(i) {
    cur = i; const c = CASES[i];
    $('bfTitle').textContent = (i === 0 ? 'Training' : 'Case ' + i) + ': ' + c.title;
    $('bfTier').textContent = c.tier;
    $('bfOrg').textContent = c.org + ' · ' + c.year;
    $('bfAtk').textContent = 'Attack: ' + c.attack;
    $('bfList').innerHTML = c.brief.map((b) => `<li>${esc(b)}</li>`).join('');
    $('bfHint').textContent = c.hint ? 'Field tip: ' + c.hint : '';
    $('bfIntel').innerHTML = intelHtml(c);
    attractTheme = c.theme;
    show('brief');
  }
  $('bStart').onclick = () => { Sfx.play('tap'); startCase(cur); };
  function killChain(stages, at) {
    return `<div class="kc">${SOC.STAGES.map((n, k) => `<span class="${stages.includes(k) ? 'on' : ''}${k === at ? ' at' : ''}">${esc(n)}</span>`).join('')}</div>`;
  }
  function techChips(p) {
    return p.techniques.length ? p.techniques.map(([id, n]) => `<span class="tech"><b>${esc(id)}</b> ${esc(n)}</span>`).join('') : '<span class="tech">Not an attack: an accident. Study it for detection and recovery.</span>';
  }
  function intelHtml(c) {
    const p = SOC.profile(c);
    return `<h4>THREAT INTEL <small>${esc(p.sev)}</small></h4>
      <p class="sub">MITRE ATT&amp;CK techniques to study for this kind of attack</p><div class="techs">${techChips(p)}</div>
      <p class="sub">Kill chain stages this kind of attack leans on</p>${killChain(p.stages, -1)}
      <p class="sub">What a SOC could watch for</p><ul class="watch">${p.detect.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>`;
  }

  function renderFiles() {
    const done = CASES.filter((c) => save.done[c.id]);
    $('filesCount').textContent = done.length + ' / ' + CASES.length;
    $('filesList').innerHTML = CASES.map((c, i) => {
      if (!save.done[c.id]) return `<details class="file" style="opacity:.45"><summary>🔒 ${i === 0 ? 'Training' : 'Case ' + i} <span>· finish it to unlock this file</span></summary></details>`;
      return `<details class="file"><summary>${esc(c.title)} <span>· ${esc(c.org)} · ${esc(c.year)} · ${esc(c.tier)}</span></summary>
        <h4>WHAT HAPPENED</h4><ul>${c.brief.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
        <h4>LESSONS</h4><ul>${c.lessons.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
        <h4>ATT&amp;CK TECHNIQUES TO STUDY</h4><div class="techs">${techChips(SOC.profile(c))}</div>
        <h4>RESPONSE PLAYBOOK</h4><ol>${SOC.profile(c).respond.map((b) => `<li>${esc(b)}</li>`).join('')}</ol>
        <h4>QUIZ ANSWERS</h4><ul>${c.qs.map((q) => `<li><b>${esc(q.q)}</b><br>${esc(q.o[q.a])}. ${esc(q.why)}</li>`).join('')}</ul></details>`;
    }).join('');
  }

  function renderSettings() {
    $('sSfx').checked = save.sfx; $('sMusic').checked = save.music; $('sLefty').checked = save.lefty; $('sBig').checked = save.big; $('sGlow').checked = save.glow !== false; $('sCrt').checked = !!save.crt;
  }
  $('sSfx').onchange = (e) => { save.sfx = Sfx.sfxOn = e.target.checked; persist(); };
  $('sMusic').onchange = (e) => { save.music = Sfx.musicOn = e.target.checked; persist(); if (save.music) Sfx.music(0); else Sfx.stopMusic(); };
  $('sLefty').onchange = (e) => { save.lefty = e.target.checked; persist(); applyPadPrefs(); };
  $('sBig').onchange = (e) => { save.big = e.target.checked; persist(); applyPadPrefs(); };
  $('sGlow').onchange = (e) => { save.glow = e.target.checked; persist(); };
  $('sCrt').onchange = (e) => { save.crt = e.target.checked; persist(); applyLook(); };
  $('sReset').onclick = () => modal(`<h2>Reset all progress?</h2><p class="q">This clears every case, star and case file.</p>
      <div class="row"><button class="btn" data-a="no">Cancel</button><button class="btn danger" data-a="yes">Reset</button></div>`, {
    no: closeModal, yes: () => { save.done = {}; save.triage = { right: 0, total: 0 }; persist(); closeModal(); show('title'); mode = 'title'; },
  }, 'no');

  // ---------- modal ----------
  let modalBack = null;
  function modal(html, actions, backKey) {
    $('modalCard').innerHTML = html; $('modal').hidden = false;
    $('modalCard').querySelectorAll('[data-a]').forEach((b) => b.onclick = () => { Sfx.play('tap'); actions[b.dataset.a](); });
    modalBack = backKey ? actions[backKey] : null;
  }
  function closeModal() { $('modal').hidden = true; modalBack = null; }

  // ---------- toast ----------
  let toastT = 0;
  function toast(t, sec) { $('toast').textContent = t; $('toast').classList.add('on'); toastT = sec || 2.6; }

  // ---------- game ----------
  let L = null, s = null, C = null, run = null;
  let attractL = Sim.build([['flat', 900]]), attract = Sim.newRun(attractL), attractTheme = 'train', attractJump = 0;
  const TIPS = {
    spike: 'Spikes hurt. Jump over them.',
    fall: 'Pits have no bottom. Some floors are fake: look for the tiny crack.',
    hook: 'Phishing hooks drop as you pass. Keep running and don\'t stop under them.',
    laser: 'Wait for the laser to go dark, then cross. Yellow flicker means it\'s about to fire.',
    bug: 'Jump on bugs from above to squash them.',
    dormant: 'Sleeping bugs wake up after you pass. Stomp them or keep moving.',
    push: 'Dodge the falling MFA pushes. Never accept one you didn\'t ask for.',
    chase: 'The infection keeps spreading. Keep moving and find the switch.',
    fakechip: 'That chip was a poisoned update. Fake chips flash red every few seconds.',
    saw: 'Saw blades roll back and forth. Jump over them as they turn away.',
    crusher: 'Crushers shake, then slam. Dash under before they drop, or wait for them to rise.',
  };

  function startCase(i) {
    cur = i; C = CASES[i]; L = Sim.build(C.ops); s = Sim.newRun(L);
    run = { wrong: {}, tips: {}, startDeaths: 0, causes: {}, assist: false, offered: false, prof: SOC.profile(C) };
    R.parts = []; R.cam = 0; R.setKillLabel(C.kill || 'STOP');
    document.querySelectorAll('.scr').forEach((x) => x.classList.remove('on'));
    $('hud').hidden = false; $('pad').hidden = false;
    $('hTitle').textContent = (i === 0 ? 'Training' : 'Case ' + i) + ': ' + C.title;
    $('hSub').textContent = C.org + ' · ' + C.year + ' · ' + C.tier;
    mode = 'play'; clearInput();
    Sfx.music(musicOf(C));
    toast(C.hint || 'Run right. Reach the exit.', 3.5);
    $('hKc').innerHTML = ''; kcAt = -2;
    updHud();
  }
  let kcAt = -2;
  function updKc() {
    if (!L || !run.prof) return;
    const st = run.prof.stages, prog = Math.max(0, Math.min(0.999, s.p.x / (L.W * 16)));
    const at = st[Math.floor(prog * st.length)];
    if (at === kcAt) return; kcAt = at;
    $('hKc').innerHTML = `<span>KILL CHAIN</span>${st.map((k) => `<i class="${k === at ? 'at' : k < at ? 'past' : ''}">${esc(SOC.STAGES[k])}</i>`).join('')}${run.assist ? '<span class="as">ASSIST</span>' : ''}`;
  }
  function updHud() {
    if (!L) return;
    $('hChips').textContent = '◆ ' + Object.keys(s.got).length + '/' + L.chips;
    $('hQs').textContent = '? ' + Object.keys(s.answered).length + '/' + L.terms;
    $('hDeaths').textContent = '☠ ' + s.deaths;
  }
  function pause() {
    if (mode !== 'play') return;
    mode = 'paused'; clearInput();
    modal(`<h2>Paused <small>${esc(C.title)}</small></h2>
      <div class="col" style="width:auto"><button class="btn big" data-a="go">▶ Resume</button>
      <button class="btn" data-a="brief">Case briefing</button>
      <button class="btn" data-a="restart">Restart case</button>
      <button class="btn" data-a="quit">Quit to cases</button></div>`, {
      go: resume,
      brief: () => modal(`<h2>${esc(C.title)} <small>${esc(C.org)} · ${esc(C.year)}</small></h2><ul>${C.brief.map((b) => `<li>${esc(b)}</li>`).join('')}</ul><div class="row"><button class="btn big" data-a="go">▶ Resume</button></div>`, { go: resume }, 'go'),
      restart: () => { closeModal(); startCase(cur); },
      quit: () => { closeModal(); L = null; Sfx.music(0); show('map'); },
    }, 'go');
  }
  function resume() { closeModal(); mode = 'play'; clearInput(); }
  // adaptive difficulty: after a rough patch, offer slow motion instead of letting frustration build
  function offerAssist() {
    if (mode !== 'play') return;
    mode = 'paused'; clearInput();
    modal(`<h2>Tough one <small>${esc(C.title)}</small></h2><p class="q">This stretch is costing you a lot of tries. Want to slow time to 75% for the rest of this case? It doesn't cost stars, and the incident report notes it.</p>
      <div class="row"><button class="btn" data-a="no">No thanks</button><button class="btn" data-a="never">Don't offer again</button><button class="btn big" data-a="yes">Slow it down</button></div>`, {
      yes: () => { run.assist = true; kcAt = -2; resume(); toast('Assist on: time runs at 75%.', 2.4); },
      no: resume,
      never: () => { save.assistOk = false; persist(); resume(); },
    }, 'no');
  }
  $('pauseBtn').onclick = () => { Sfx.play('tap'); pause(); };

  function shuffle(n, seed) { const a = [...Array(n).keys()]; let x = seed * 9301 + 49297; for (let i = n - 1; i > 0; i--) { x = (x * 9301 + 49297) % 233280; const j = Math.floor((x / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function openQuestion(qi) {
    mode = 'question'; clearInput();
    const q = C.qs[qi];
    const order = shuffle(q.o.length, cur * 7 + qi * 3 + 1);
    const html = `<h2>Terminal ${qi + 1} of ${C.qs.length} <small>${esc(C.org)} · ${esc(C.year)}</small></h2>
      <p class="q">${esc(q.q)}</p><div class="opts">${order.map((k) => `<button class="opt" data-k="${k}">${esc(q.o[k])}</button>`).join('')}</div><div id="qwhy"></div>`;
    $('modalCard').innerHTML = html; $('modal').hidden = false; modalBack = null;
    $('modalCard').querySelectorAll('.opt').forEach((b) => b.onclick = () => {
      const k = +b.dataset.k;
      if (b.disabled) return;
      if (k === q.a) {
        Sfx.play('right'); b.classList.add('ok');
        $('modalCard').querySelectorAll('.opt').forEach((o) => { o.disabled = true; });
        $('qwhy').innerHTML = `<div class="why">✔ ${esc(q.why)}</div><div class="row"><button class="btn big" id="qGo">Open the gate ▶</button></div>`;
        $('qGo').onclick = () => { Sfx.play('tap'); closeModal(); Sim.answer(s, qi); handleEvents(); mode = 'play'; clearInput(); updHud(); };
        $('qGo').scrollIntoView({ block: 'nearest' });
      } else {
        Sfx.play('wrong'); b.classList.add('bad'); b.disabled = true; run.wrong[qi] = true;
        $('qwhy').innerHTML = `<div class="why no">✖ Not quite. Think about what actually happened in this case and try again.</div>`;
      }
    });
  }

  function finish() {
    mode = 'done'; clearInput();
    Sfx.stopMusic(); Sfx.play('win');
    if (cur === 0) { report(null); return; }
    const tr = SOC.triage(C, cur * 13 + 5);
    modal(`<h2>Triage drill <small>${esc(C.org)} · ${esc(C.year)}</small></h2>
      <p class="q">Your SIEM fired three alerts during this incident. Only one is linked to this attack. Which one do you escalate?</p>
      <div class="opts">${tr.alerts.map((a, k) => `<button class="opt alert" data-k="${k}"><b>ALERT ${k + 1}</b> ${esc(a.t)}</button>`).join('')}</div><div id="qwhy"></div>`, {}, null);
    $('modalCard').querySelectorAll('.alert').forEach((b) => b.onclick = () => {
      const k = +b.dataset.k, ok = tr.alerts[k].real;
      $('modalCard').querySelectorAll('.alert').forEach((o) => { o.disabled = true; if (tr.alerts[+o.dataset.k].real) o.classList.add('ok'); });
      if (!ok) b.classList.add('bad');
      Sfx.play(ok ? 'right' : 'wrong');
      save.triage = save.triage || { right: 0, total: 0 }; save.triage.total++; if (ok) save.triage.right++; persist();
      const t0 = tr.technique;
      $('qwhy').innerHTML = `<div class="why${ok ? '' : ' no'}">${ok ? '✔ True positive. ' : '✖ That one is normal day-to-day noise. '}The real signal fits ${t0 ? esc(t0[0] + ' ' + t0[1]) : 'this incident'}. Good triage means knowing what normal looks like.</div><div class="row"><button class="btn big" id="qGo">Write the incident report ▶</button></div>`;
      $('qGo').onclick = () => { Sfx.play('tap'); report(ok); };
      $('qGo').scrollIntoView({ block: 'nearest' });
    });
  }
  function report(triageOk) {
    const chips = Object.keys(s.got).length, allChips = chips >= L.chips;
    const wrong = Object.keys(run.wrong).length, firstTry = C.qs.length - wrong;
    const stars = 1 + (wrong === 0 ? 1 : 0) + (allChips ? 1 : 0);
    const prev = save.done[C.id];
    const best = { stars: Math.max(stars, prev ? prev.stars : 0), deaths: Math.min(s.deaths, prev ? prev.deaths : 1e9), time: Math.min(s.time, prev ? prev.time : 1e9) };
    save.done[C.id] = best; persist();
    const nextI = cur + 1 < CASES.length ? cur + 1 : -1;
    const mm = Math.floor(s.time / 60), ss = Math.floor(s.time % 60);
    const p = run.prof;
    const top = Object.entries(run.causes).sort((a, b) => b[1] - a[1])[0];
    modal(`<h2>Incident report <small>${esc(C.title)} · ${esc(C.org)} · ${esc(C.year)}</small></h2>
      <div class="ir-top"><span class="sev s${p.sev.slice(-1)}">${esc(p.sev)}</span><span class="pill">${esc(C.attack)}</span><span class="pill ok">Status: closed</span></div>
      <div class="stars">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></div>
      <div class="stats"><div><b>${mm}:${String(ss).padStart(2, '0')}</b>time to close</div><div><b>${s.deaths}</b>deaths</div><div><b>${chips}/${L.chips}</b>evidence chips</div><div><b>${firstTry}/${C.qs.length}</b>right first try</div></div>
      <p style="font-size:12px;opacity:.7;text-align:center">★ close the case · ★ every answer right first try · ★ every evidence chip${triageOk != null ? ' · Triage: ' + (triageOk ? 'true positive found' : 'missed') : ''}${run.assist ? ' · Assist used' : ''}</p>
      <details open><summary>TIMELINE</summary><ol class="tl">${C.brief.map((b, k) => `<li><b>${k === 0 ? esc(C.year) : 'Then'}</b>${esc(b)}</li>`).join('')}</ol></details>
      <details><summary>ATT&amp;CK TECHNIQUES TO STUDY</summary><div class="techs">${techChips(p)}</div>${killChain(p.stages, -1)}</details>
      <details><summary>DETECTION OPPORTUNITIES</summary><ul>${p.detect.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></details>
      <details><summary>RESPONSE PLAYBOOK</summary><ol>${p.respond.map((d) => `<li>${esc(d)}</li>`).join('')}</ol></details>
      <details open><summary>LESSONS FROM ${esc(C.org.toUpperCase())}</summary><ul>${C.lessons.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></details>
      ${top && top[1] >= 3 && TIPS[top[0]] ? `<p class="hint">Your run: most deaths came from one trap. ${esc(TIPS[top[0]])}</p>` : ''}
      <div class="row"><button class="btn" data-a="map">Cases</button><button class="btn" data-a="again">Replay</button>${nextI > 0 ? '<button class="btn big" data-a="next">Next case ▶</button>' : ''}</div>
      ${nextI < 0 ? '<p class="q" style="text-align:center;margin-top:8px">You closed every case. Check Case files to review them all.</p>' : ''}`, {
      map: () => { closeModal(); L = null; Sfx.music(0); show('map'); },
      again: () => { closeModal(); startCase(cur); },
      next: () => { closeModal(); L = null; openBrief(nextI); },
    }, 'map');
  }

  function handleEvents() {
    if (!s) return;
    const p = s.p;
    for (const e of s.ev) {
      const [k, why] = e.split(':');
      switch (k) {
        case 'jump': Sfx.play('jump'); R.dust(p.x + 5, p.y + 14); break;
        case 'land': R.dust(p.x + 5, p.y + 14); break;
        case 'chip': Sfx.play('chip'); R.burst(p.x + 5, p.y + 4, '#facc15', 10, 90); updHud(); break;
        case 'die':
          Sfx.play('die'); R.shake = 7;
          if (window.FX) { FX.shatter(p, why); R.burst(p.x + 5, p.y + 7, '#5eead4', 8, 120); }
          else { R.burst(p.x + 5, p.y + 7, '#14b8a6', 16, 160); R.burst(p.x + 5, p.y + 4, '#e2e8f0', 8, 120); R.burst(p.x + 5, p.y + 7, '#ff7a1a', 6, 140); }
          if (navigator.vibrate) try { navigator.vibrate(40); } catch (er) { /* ignore */ }
          run.causes[why] = (run.causes[why] || 0) + 1;
          if (TIPS[why] && !run.tips[why]) { run.tips[why] = 1; setTimeout(() => toast(TIPS[why], 3.2), 500); }
          else if (TIPS[why] && run.causes[why] === 3) setTimeout(() => toast('Same trap again. ' + TIPS[why], 3.6), 500);
          if (s.deaths >= 6 && !run.offered && !run.assist && save.assistOk) { run.offered = true; setTimeout(offerAssist, 900); }
          updHud(); break;
        case 'pop': Sfx.play('pop'); break;
        case 'term': Sfx.play('term'); break;
        case 'gate': Sfx.play('gate'); break;
        case 'win': break;
        case 'alarm': Sfx.play('alarm'); toast(C.id === 'notpetya' ? 'The wiper is spreading. Run, and isolate the network!' : C.id === 'moveit' ? 'Data is being stolen. Run to the patch!' : C.id === 'wannacry' ? 'Infection spreading! Run to the kill switch!' : 'The attack is spreading! Run and hit ' + (C.kill || 'STOP') + '!', 3); break;
        case 'killswitch': Sfx.play('killswitch'); R.burst(p.x + 5, p.y, '#22c55e', 16, 140); toast(C.id === 'wannacry' ? 'Kill switch registered. The worm stops spreading.' : 'Stopped. Nice work.', 2.6); break;
        case 'troll': Sfx.play('troll'); toast('The exit ran away. Attackers don\'t make it easy.', 2.2); break;
        case 'wake': Sfx.play('wake'); break;
        case 'boom': Sfx.play('boom'); R.burst(p.x + 5, p.y + 5, '#ff2d55', 18, 200); break;
        case 'stomp': Sfx.play('stomp'); R.burst(p.x + 5, p.y + 14, '#ef4444', 4, 100); break;
        case 'slam': Sfx.play('slam'); R.shake = Math.max(R.shake, 4); break;
        default: Sfx.play(k);
      }
    }
    s.ev.length = 0;
  }

  // ---------- loop ----------
  let last = performance.now(), acc = 0, time = 0, kcT = 0;
  // cheap bloom: shrink the frame into a small canvas and add it back on top, blurred by the upscale
  const bloomCv = document.createElement('canvas'), bctx = bloomCv.getContext('2d');
  function bloom() {
    if (!save.glow) return;
    const bw = Math.max(1, Math.round(cv.width / 6)), bh = Math.max(1, Math.round(cv.height / 6));
    if (bloomCv.width !== bw || bloomCv.height !== bh) { bloomCv.width = bw; bloomCv.height = bh; }
    bctx.imageSmoothingEnabled = true; bctx.globalCompositeOperation = 'copy'; bctx.filter = 'brightness(0.9) contrast(1.6)';
    bctx.drawImage(cv, 0, 0, bw, bh); bctx.filter = 'none';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.32;
    ctx.drawImage(bloomCv, 0, 0, cv.width, cv.height); ctx.restore(); ctx.imageSmoothingEnabled = false;
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; time += dt;
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); }
    if (mode === 'play' && L) {
      acc += run.assist ? dt * 0.75 : dt;
      kcT += dt; if (kcT > 0.25) { kcT = 0; updKc(); }
      let n = 0;
      while (acc >= Sim.DT && n < 4) {
        Sim.step(L, s, inp); acc -= Sim.DT; n++;
        handleEvents();
        if (window.FX) FX.step(L, s);
        if (s.pendingQ != null) { openQuestion(s.pendingQ); acc = 0; break; }
        if (s.won) { finish(); acc = 0; break; }
        if (s.p.dead && s.p.deadT <= 0) { s = Sim.newRun(L, Sim.keepOf(s)); updHud(); }
      }
      if (n >= 4) acc = 0;
      R.tick(dt);
      R.draw(ctx, vw, VH, L, s, C.theme, time, { dt }); bloom();
    } else if (L && (mode === 'paused' || mode === 'question' || mode === 'done')) {
      R.tick(dt);
      R.draw(ctx, vw, VH, L, s, C.theme, time, { dt });
    } else {
      // attract mode behind menus
      attractJump -= dt;
      const a = { right: true, jump: attractJump < 0.25 && attractJump > 0 };
      if (attractJump < 0) attractJump = 1.2 + Math.random() * 1.5;
      for (let k = 0; k < 2 && k * Sim.DT < dt + 0.001; k++) { Sim.step(attractL, attract, a); if (window.FX) FX.step(attractL, attract); }
      attract.ev.length = 0;
      if (attract.p.x > attractL.W * 16 - 400) attract = Sim.newRun(attractL);
      R.draw(ctx, vw, VH, attractL, attract, attractTheme, time, { dt, snap: true }); bloom();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // cycle title themes
  const themeKeys = Object.keys(R.THEMES); let ti = 0;
  setInterval(() => { if (mode === 'title') { ti = (ti + 1) % themeKeys.length; attractTheme = themeKeys[ti]; } }, 4000);

  // ---------- Android hooks ----------
  window.__onPause = () => { persist(); if (mode === 'play') pause(); Sfx.stopMusic(); };
  window.__onResume = () => { if (mode !== 'title' && Sfx.musicOn && mode !== 'done') Sfx.music(C ? musicOf(C) : 0); };
  window.__onBack = () => {
    if (!$('modal').hidden) { if (mode === 'paused') { resume(); return true; } if (modalBack) { modalBack(); return true; } return true; }
    if (mode === 'play') { pause(); return true; }
    const on = document.querySelector('.scr.on');
    if (on && on.id === 'scr-brief') { show('map'); return true; }
    if (on && on.id !== 'scr-title') { show('title'); mode = 'title'; return true; }
    return false;
  };
  window.__BR = { get s() { return s; }, get L() { return L; }, startCase, get mode() { return mode; }, answer: (q) => { Sim.answer(s, q); }, save: () => save };

  applyLook(); show('title'); mode = 'title';
})();
