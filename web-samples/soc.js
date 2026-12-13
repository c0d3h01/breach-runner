{
const { $, esc, toast, sfx, person, HINT, starsHTML } = KIT;
const ACTS = { dismiss: 'Dismiss as harmless', disable: 'Disable account', block: 'Block it', isolate: 'Isolate machine', escalate: 'Wake the boss' };
const T = [
  { at: 1, src: 'Helpdesk', t: 'Password reset for R. Patel', b: 'User asked the helpdesk to reset her password after forgetting it.', look: [['Check caller', 'Call came from the phone number on her staff record.'], ['Check account', 'Active employee, signs in every weekday.']], good: 'dismiss' },
  { at: 6, src: 'Backup system', t: 'Nightly backup finished', b: 'Backup of the billing database completed in 41 minutes.', look: [['Check history', 'Same time and size as every night this month.']], good: 'dismiss' },
  { at: 11, src: 'VPN gateway', t: "VPN sign-in on account 'legacy_vpn07'", b: 'Successful remote sign-in at 02:14 from an address never seen before.', look: [['Last used', 'This account has not been used in over a year.'], ['Sign-in rules', 'No multi-factor sign-in. Password only.'], ['Leaked passwords', 'This password appears in a leaked password list online.']], good: 'disable', atk: 1, fuse: 45, zone: 'Remote access' },
  { at: 17, src: 'Firewall', t: 'Port scan from 203.0.113.40', b: 'An outside address is probing many ports on the website servers.', look: [['Who owns it', 'Your contracted testing company. Their scan is booked for tonight.']], good: 'dismiss', costly: true },
  { at: 24, src: 'User report', t: 'Odd invoice email', b: 'A clerk reports an email asking her to pay an urgent invoice through a new link.', look: [['Check sender', 'The sending domain was registered two days ago.'], ['Check link', 'The link leads to a fake sign-in page.']], good: 'block' },
  { at: 31, src: 'Network monitor', t: 'Huge upload from file server FS-02', b: 'FS-02 has sent 100 GB to an unknown cloud storage host in the last hour.', look: [['Normal traffic', 'FS-02 usually sends under 1 GB a night.'], ['Destination', 'The host has never been contacted by the company before.']], good: 'block', atk: 2, fuse: 45, zone: 'File server' },
  { at: 38, src: 'Asset manager', t: 'New laptop joined the network', b: 'Laptop LT-5521 connected in the Houston office.', look: [['Check record', 'IT registered this laptop for a new hire this afternoon.']], good: 'dismiss', costly: true },
  { at: 46, src: 'Endpoint guard', t: 'Thousands of files renamed on BILL-01', b: 'Files on the billing server are being renamed and scrambled at high speed.', look: [['Process', 'An unknown program started from a temp folder.'], ['Ransom note', 'A text file appeared in every folder demanding payment.']], good: 'isolate', atk: 3, fuse: 40, zone: 'Billing' },
  { at: 53, src: 'Facilities', t: 'Printer offline on floor 3', b: 'Printer P3-East reports a paper jam.', look: [['Check device', 'Paper jam sensor triggered. Nothing else.']], good: 'dismiss' }
];
const ZONES = ['Remote access', 'File server', 'Billing', 'Pipeline control'];
let S, root, tick;
function clock() { const m = 120 + Math.floor(S.t * 2); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
function map() {
  const reached = S.stage;
  return `<svg viewBox="0 0 400 70" style="width:100%;display:block">${ZONES.map((z, k) => {
    const x = 50 + k * 100, hot = k < reached;
    return `${k ? `<path d="M${x - 70} 30H${x - 30}" stroke="${hot ? '#ff5d6c' : '#2c4a50'}" stroke-width="4"/>${hot ? `<circle r="4" fill="#ff5d6c"><animateMotion dur="1s" repeatCount="indefinite" path="M${x - 70} 30H${x - 30}"/></circle>` : ''}` : ''}
      <rect x="${x - 30}" y="10" width="60" height="40" rx="8" fill="${hot ? '#5a1f27' : '#1e3338'}" stroke="${hot ? '#ff5d6c' : '#2fb8a3'}" stroke-width="2.5">${hot ? '<animate attributeName="fill" values="#5a1f27;#8a2a35;#5a1f27" dur="1.2s" repeatCount="indefinite"/>' : ''}</rect>
      <text x="${x}" y="66" font-size="11" fill="#9fb6b1" text-anchor="middle">${z}</text>`;
  }).join('')}</svg>`;
}
function urgent() { return T.filter(x => x.atk && S.arr.has(x.at) && !S.done.has(x.at)).sort((a, b) => a.at - b.at)[0]; }
function setHints() {
  const u = urgent();
  const open = T.filter(x => S.arr.has(x.at) && !S.done.has(x.at));
  HINT.set('soc', []);
  HINT.steps = [
    'Most tickets are harmless. Watch for things that are forgotten, brand new to the network, or far bigger than normal.',
    u ? `Open "${u.t}" and press every lookup button before you decide.` : open.length ? 'Nothing dangerous is waiting. Use the lookups to confirm the open tickets are normal, then dismiss them.' : 'All clear for now. Wait for the next ticket.',
    u ? `For "${u.t}", choose "${ACTS[u.good]}".` : open.length ? `For "${open[0].t}", choose "${ACTS[open[0].good]}".` : 'Nothing to do until the next ticket arrives.'
  ];
}
function render() {
  setHints();
  const open = T.filter(x => S.arr.has(x.at));
  const cur = T.find(x => x.at === S.open);
  root.innerHTML = `<div class="top">${KIT.back()}<h2>SOC Night Shift</h2><span class="tag" style="font-size:16px;color:var(--gold)">${clock()}</span></div>
    <div class="panel" style="padding:8px 10px;display:flex;gap:14px;flex-wrap:wrap;align-items:center">
      <span>Attack reach: <b style="color:${S.stage ? 'var(--bad)' : 'var(--ok)'}">${S.stage ? ZONES[S.stage - 1] : 'Stopped at the door'}</b></span>
      <span>Business happy: <b style="color:${S.biz < 70 ? 'var(--bad)' : 'var(--ok)'}">${S.biz}%</b></span>
      <span class="sub">Coffee ${'●'.repeat(Math.max(0, 4 - Math.floor(S.t / 18)))}${'○'.repeat(Math.min(4, Math.floor(S.t / 18)))}</span></div>
    <div class="panel" style="margin-top:8px;padding:6px 10px">${map()}</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:10px;margin-top:10px">
      <div class="panel" style="padding:8px"><b style="display:block;padding:4px 6px">Ticket queue (${open.filter(x => !S.done.has(x.at)).length} open)</b>
        ${open.slice().reverse().map(x => {
          const d = S.done.get(x.at), left = x.atk && !d ? Math.max(0, x.fuse - (S.t - x.at)) : 0;
          return `<button data-tk="${x.at}" style="display:block;width:100%;text-align:left;padding:10px;border-radius:10px;margin:4px 0;background:${S.open === x.at ? 'var(--p2)' : 'transparent'};border:1px solid ${S.open === x.at ? 'var(--tea)' : 'var(--line)'};opacity:${d ? .55 : 1}">
            <span class="sub" style="font-size:12px">${esc(x.src)}</span>${d ? ` <span class="tag" style="color:${d.ok ? 'var(--ok)' : 'var(--bad)'}">${d.ok ? 'Handled' : 'Wrong call'}</span>` : ''}
            <span style="display:block;font-weight:600">${esc(x.t)}</span>
            ${left ? `<span style="display:block;height:4px;background:var(--line);border-radius:2px;margin-top:6px"><i data-bar="${x.at}" style="display:block;height:4px;border-radius:2px;width:${left / x.fuse * 100}%;background:${left < 15 ? 'var(--bad)' : 'var(--gold)'}"></i></span>` : ''}</button>`;
        }).join('') || '<p class="sub" style="padding:6px">Quiet so far…</p>'}</div>
      <div class="panel" id="det">${cur ? detail(cur) : `<div style="display:flex;gap:12px;align-items:center"><div style="width:90px">${person({ shirt: '#3d5a80', hair: '#111', style: 'long' })}</div><p class="sub">Tap a ticket in the queue to open it. Use the lookup buttons, then make a call.</p></div>`}</div>
    </div>`;
  root.querySelectorAll('[data-tk]').forEach(b => b.onclick = () => { sfx.tap(); S.open = +b.dataset.tk; render(); if (innerWidth < 700) $('#det').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  root.querySelectorAll('[data-lk]').forEach(b => b.onclick = () => { sfx.tap(); S.seen.add(S.open + ':' + b.dataset.lk); render(); });
  root.querySelectorAll('[data-act]').forEach(b => b.onclick = () => act(cur, b.dataset.act));
}
function detail(x) {
  const d = S.done.get(x.at);
  return `<span class="sub" style="font-size:13px">${esc(x.src)} · ticket ${x.at}</span><h3 style="font-size:20px;margin:4px 0 8px">${esc(x.t)}</h3><p style="margin:0 0 10px">${esc(x.b)}</p>
    <div style="display:grid;gap:6px">${x.look.map(([l, r], k) => S.seen.has(x.at + ':' + k)
      ? `<div style="padding:8px 10px;border-radius:10px;background:#0b2030;border-left:4px solid var(--tea)"><b style="font-size:13px">${esc(l)}</b><br>${esc(r)}</div>`
      : `<button class="btn alt" data-lk="${k}" style="text-align:left">Look up: ${esc(l)}</button>`).join('')}</div>
    ${d ? `<p style="margin-top:10px;color:${d.ok ? 'var(--ok)' : 'var(--bad)'}">${esc(d.msg)}</p>` : `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px">${Object.entries(ACTS).map(([k, v]) => `<button class="btn ${k === 'dismiss' ? 'alt' : ''}" data-act="${k}" style="flex:1 1 140px;${k === 'dismiss' ? '' : 'background:' + (k === 'escalate' ? '#8d99ae' : 'var(--acc)')}">${v}</button>`).join('')}</div>`}`;
}
function act(x, a) {
  let ok = a === x.good, msg;
  if (a === 'escalate') {
    S.biz = Math.max(0, S.biz - 5);
    if (x.atk) { ok = true; msg = 'The boss took over. It was the right worry, but a direct action would have been faster.'; }
    else { ok = false; msg = 'The boss was woken for nothing. Grumpy video call.'; }
  } else if (ok) msg = x.atk ? 'Good call. That stopped this step of the attack.' : 'Correct. Nothing to worry about.';
  else {
    if (!x.atk && a !== 'dismiss') S.biz = Math.max(0, S.biz - (x.costly ? 20 : 10));
    msg = x.atk ? `That did not stop it. The right call was "${ACTS[x.good]}".` : `That was harmless. "${ACTS[a]}" annoyed the business.`;
  }
  if (x.atk && !ok) advance(x);
  S.done.set(x.at, { ok, msg });
  if (!ok) { S.miss++; HINT.wrong(); sfx.bad(); toast(msg, 'bad'); } else { sfx.good(); toast(msg, 'good'); }
  render(); check();
}
function advance(x) { S.stage = Math.max(S.stage, x.atk); sfx.alarm(); }
function step() {
  S.t += 0.5;
  let changed = false;
  T.forEach(x => {
    if (x.at <= S.t && !S.arr.has(x.at)) { changed = true; S.arr.add(x.at); x.atk ? sfx.alarm() : KIT.beep(880, .08, 'sine', .04); if (S.open == null) S.open = x.at; }
    if (x.atk && S.arr.has(x.at) && !S.done.has(x.at) && S.t - x.at >= x.fuse) {
      changed = true; advance(x); S.miss++; S.done.set(x.at, { ok: false, msg: `Too slow. The attack moved on. The right call was "${ACTS[x.good]}".` }); toast('Too slow! The attack spread to ' + x.zone + '.', 'bad');
    }
  });
  if (changed) render(); else live();
  check();
}
function live() {
  const c = root.querySelector('.top .tag'); if (c) c.textContent = clock();
  root.querySelectorAll('[data-bar]').forEach(i => {
    const x = T.find(y => y.at === +i.dataset.bar), left = Math.max(0, x.fuse - (S.t - x.at));
    i.style.width = (left / x.fuse * 100) + '%'; i.style.background = left < 15 ? 'var(--bad)' : 'var(--gold)';
  });
}
function check() {
  if (S.over || S.arr.size < T.length || S.done.size < T.length) return;
  S.over = true; clearInterval(tick);
  setTimeout(decision, 900);
}
function decision() {
  const look = { shirt: '#2b2d42', hair: '#555', style: 'bald', mood: S.stage ? 'worried' : 'happy' };
  HINT.set('dec', ['There is no wrong answer here. Think about safety versus cost.', 'If you cannot tell how far attackers got, playing safe protects people.', 'The real company chose to shut down. Either answer finishes the shift.']);
  root.innerHTML = `<div class="top">${KIT.back()}<h2>SOC Night Shift</h2><span class="tag">06:00 call</span></div>
    <div class="panel"><div class="dlg"><div class="who talk">${person(look)}</div><div class="bubble"><b>Dana, head of operations (video call)</b>
    ${S.stage >= 3 ? 'Billing is locked and there is a ransom note on every server. We cannot bill customers. Do we shut the whole pipeline down until we know the control systems are safe?'
      : S.stage ? 'They got further than I would like. The control systems look fine, but I am nervous. Shut the pipeline down as a precaution?'
      : 'You stopped them at the door. Still, should we pause the pipeline while we double-check everything?'}</div></div>
    <div style="display:grid;gap:8px;margin-top:12px"><button class="btn" data-d="1">Shut it down while we check</button><button class="btn alt" data-d="0">Keep it running</button></div></div>`;
  setTimeout(() => { const t = root.querySelector('.talk'); if (t) t.classList.remove('talk'); }, 2000);
  root.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { sfx.tap(); S.shut = b.dataset.d === '1'; end(); });
}
function end() {
  HINT.set('end', ['Shift over. Try another sample from the list.', 'Use All samples at the top.', 'Tap All samples.']);
  const stars = Math.max(1, 3 - (S.stage >= 2 ? 1 : 0) - (S.biz < 70 ? 1 : 0) - (HINT.usedAnswer ? 1 : 0));
  root.innerHTML = `<div class="top">${KIT.back()}<h2>Shift report</h2></div>
    <div class="panel" style="text-align:center">${starsHTML(stars)}<h3 style="font-size:24px;margin:6px 0">${S.stage ? 'Attack reached ' + ZONES[S.stage - 1] : 'Attack stopped at the door'}</h3>
    <p class="sub">Business happy ${S.biz}% · ${S.miss} wrong or late calls · you chose to ${S.shut ? 'shut the pipeline down' : 'keep it running'}</p></div>
    <div class="panel" style="margin-top:10px"><b>What really happened: Colonial Pipeline, May 2021</b>
    <p>The DarkSide ransomware group signed in through an old VPN account that had no multi-factor sign-in. Its password had leaked online. They stole about 100 GB of data, then encrypted business systems, including billing.</p>
    <p>On 7 May 2021 the company shut down its whole pipeline as a precaution, which caused fuel shortages across the US East Coast for several days. It paid a ransom of 75 bitcoin, about 4.4 million US dollars, and the US Justice Department later recovered about 63.7 bitcoin.</p>
    <p><b>Lesson:</b> remove accounts nobody uses, and require multi-factor sign-in on every remote access account.</p>
    ${KIT.back()} <button class="btn" id="again">Play again</button></div>`;
  $('#again').onclick = () => start(root);
}
function handover() {
  HINT.set('hand', ['Read the handover, then start the shift.', 'Tap Start shift.', 'Tap Start shift.']);
  root.innerHTML = `<div class="top">${KIT.back()}<h2>SOC Night Shift</h2><span class="tag">Handover, 02:00</span></div>
    <div class="panel" style="background:linear-gradient(#101a2a,#0f1b1e)"><div class="dlg"><div class="who talk">${person({ shirt: '#e07a5f', hair: '#c9a227', style: 'long', mood: 'happy' })}</div>
    <div class="bubble"><b>Lee, day-shift analyst</b>Quiet day. The testing company has a port scan booked tonight, so ignore that one. IT set up a new laptop for a hire in Houston. Everything else is yours. Good luck!</div></div></div>
    <div class="panel" style="margin-top:10px"><b>How to play</b><ul style="margin:6px 0 0;padding-left:20px"><li>Tickets arrive in the queue. Dangerous ones have a timer bar.</li><li>Open a ticket and use its lookup buttons to learn more.</li><li>Pick an action. Blocking harmless things makes the business unhappy.</li></ul>
    <button class="btn" id="go" style="margin-top:12px">Start shift</button></div>`;
  setTimeout(() => { const t = root.querySelector('.talk'); if (t) t.classList.remove('talk'); }, 2500);
  $('#go').onclick = () => { sfx.good(); tick = setInterval(step, 500); render(); };
}
function start(r) {
  root = r; clearInterval(tick); HINT.reset();
  S = { t: 0, arr: new Set(), done: new Map(), seen: new Set(), open: null, stage: 0, biz: 100, miss: 0, over: false };
  handover();
}
GAMES['soc-night-shift'] = { start, stop() { clearInterval(tick); } };
}
