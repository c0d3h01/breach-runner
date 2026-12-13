{
const { $, esc, toast, sfx, person, HINT, starsHTML } = KIT;
const EV = {
  email: { t: 'Phishing email', d: 'An email on the vendor PC carried an attachment that installed password-stealing malware.', room: 0, x: 118, y: 112 },
  stmt: { t: "Vendor's statement", d: 'The same PC that reads email is used to log in to the retailer\'s supplier portal.', room: 0, who: true },
  portal: { t: 'Vendor portal login', d: "The vendor's account signed in to the retailer's network, then reached systems a vendor never needs.", room: 1, x: 98, y: 78 },
  alert: { t: 'Alert marked low priority', d: 'The security tool flagged new malware in late November. It was not acted on in time.', room: 1, x: 262, y: 78 },
  pos: { t: 'Checkout malware', d: 'A program on the checkout terminal copies card numbers from memory each time a card is swiped.', room: 2, x: 118, y: 120 },
  note: { t: 'Angry staff note', d: 'A note from an employee upset about his shifts. There is nothing technical in it.', room: 2, x: 262, y: 70 },
  exfil: { t: 'Server sending files out', d: 'An internal server collected files of card data and sent them out to servers abroad.', room: 3, x: 200, y: 96 }
};
const REAL = ['email', 'stmt', 'portal', 'alert', 'pos', 'exfil'];
const LINKS = [
  { a: 'email', b: 'portal', t: "The vendor's stolen login was the way in." },
  { a: 'pos', b: 'exfil', t: 'Checkout malware gathered cards, and a server sent them out.' },
  { a: 'alert', b: 'pos', t: 'Warnings about the malware fired but were not acted on.' }
];
const TL = ['Vendor staff open a phishing email', "Attackers sign in with the vendor's login", 'Malware is placed on checkout terminals', 'Card data piles up on an internal server', 'The data is sent out of the network'];
const ROOMS = [
  { name: 'Vendor office', who: { name: 'Sam, vendor office manager', look: { shirt: '#6a994e', hair: '#5a3a22', mood: 'worried' }, x: 290,
    lines: ['We look after heating and cooling for their stores. Small team, one shared PC.', 'That PC is where we read email. It is also where we log in to the retailer\'s supplier portal for billing.', 'An invoice email came in during the autumn. I think someone opened it.'] } },
  { name: 'Security room', who: { name: 'Mei, night analyst', look: { shirt: '#3d5a80', hair: '#111', style: 'long', glasses: true }, x: 180,
    lines: ['Our malware detector did flag something new on the checkout systems in late November.', 'There were a lot of alerts that week. That one was treated as low priority.', 'Check the login records on the left screen too. A vendor account went places it never should.'] } },
  { name: 'Store checkout', who: { name: 'Joe, store manager', look: { shirt: '#d62839', hair: '#2b1d14', mood: 'cross', style: 'bald' }, x: 330,
    lines: ['Customers are calling the bank in tears. Strange charges on their cards.', 'If you ask me it was Gary. He left an angry note in the break room after I changed his shifts.', 'He would never touch a computer though. Can barely use the till.'] } },
  { name: 'Server room', who: null }
];
let S, root;
function scene(i) {
  const r = ROOMS[i];
  const spots = Object.entries(EV).filter(([k, e]) => e.room === i && !e.who).map(([k, e]) =>
    `<g class="spot" data-k="${k}" tabindex="0" role="button" aria-label="Inspect ${esc(e.t)}" style="cursor:pointer">
      ${S.found.has(k) ? `<circle cx="${e.x}" cy="${e.y}" r="11" fill="#5fd08a" opacity=".9"/><path d="M${e.x-5} ${e.y}l4 4 7-8" stroke="#0f1b1e" stroke-width="2.5" fill="none"/>`
      : `<circle cx="${e.x}" cy="${e.y}" r="16" fill="#ffd166" opacity=".25"><animate attributeName="r" values="12;20;12" dur="1.6s" repeatCount="indefinite"/></circle><circle cx="${e.x}" cy="${e.y}" r="8" fill="#ffd166"/><text x="${e.x}" y="${e.y+4}" font-size="11" text-anchor="middle" fill="#1b0e06" font-weight="700">?</text>`}</g>`).join('');
  const bg = [
    `<rect width="400" height="220" fill="#7b5a43"/><rect y="160" width="400" height="60" fill="#4d3829"/><rect x="230" y="26" width="70" height="60" fill="#9cc3d5"/><g stroke="#cfe6f2" stroke-width="1.2" opacity=".8"><path d="M240 30l-6 14M262 34l-6 14M284 30l-6 14M250 52l-6 14M272 56l-6 14"><animateTransform attributeName="transform" type="translate" values="0 -10;0 20" dur="1s" repeatCount="indefinite"/></path></g><rect x="228" y="24" width="74" height="64" fill="none" stroke="#3b2b1f" stroke-width="5"/>
     <rect x="40" y="126" width="170" height="12" fill="#3b2b1f"/><rect x="50" y="138" width="10" height="40" fill="#3b2b1f"/><rect x="190" y="138" width="10" height="40" fill="#3b2b1f"/><rect x="92" y="84" width="54" height="40" rx="3" fill="#222"/><rect x="96" y="88" width="46" height="30" fill="#4a90a4"/><rect x="100" y="92" width="34" height="4" fill="#fdf6e9"/><rect x="100" y="100" width="26" height="3" fill="#fdf6e9"/><rect x="20" y="70" width="40" height="56" fill="#5c4433"/><rect x="24" y="78" width="32" height="10" fill="#6d5340"/><rect x="24" y="94" width="32" height="10" fill="#6d5340"/><text x="160" y="118" font-size="10" fill="#fdf6e9" opacity=".7">invoices</text>`,
    `<rect width="400" height="220" fill="#101a2a"/><rect y="168" width="400" height="52" fill="#17243a"/><rect x="40" y="30" width="116" height="80" rx="4" fill="#0b2030" stroke="#2fb8a3" stroke-width="2"/>${[0,1,2,3,4,5].map(k => `<rect x="50" y="${40+k*11}" width="${50+((k*37)%50)}" height="5" fill="${k===3?'#ff7a3d':'#2fb8a3'}" opacity=".8"/>`).join('')}<rect x="206" y="30" width="116" height="80" rx="4" fill="#0b2030" stroke="#ff5d6c" stroke-width="2"/><path d="M216 92l18-20 16 10 22-30 16 18 18-12" stroke="#ffd166" stroke-width="2" fill="none"/><circle cx="300" cy="44" r="5" fill="#ff5d6c"><animate attributeName="opacity" values="1;.2;1" dur="1s" repeatCount="indefinite"/></circle><rect x="20" y="140" width="360" height="12" fill="#2a3446"/>`,
    `<rect width="400" height="220" fill="#e8e1d3"/><rect y="170" width="400" height="50" fill="#b9ad97"/><rect x="200" y="20" width="110" height="140" fill="#cfc4ad"/><rect x="226" y="40" width="64" height="120" fill="#8a7a60"/><rect x="244" y="56" width="36" height="28" fill="#fdf6e9" transform="rotate(4 262 70)"/><text x="262" y="74" font-size="8" text-anchor="middle" fill="#d62839" transform="rotate(4 262 70)">UNFAIR!!</text><text x="256" y="152" font-size="9" fill="#5d5240">break room</text>${[0,1,2].map(k => `<rect x="10" y="${40+k*36}" width="60" height="6" fill="#8a7a60"/><rect x="14" y="${22+k*36}" width="12" height="18" fill="#d62839"/><rect x="30" y="${26+k*36}" width="14" height="14" fill="#2fb8a3"/><rect x="48" y="${20+k*36}" width="10" height="20" fill="#ffd166"/>`).join('')}<rect x="70" y="128" width="110" height="44" fill="#5d5240"/><rect x="100" y="98" width="36" height="30" rx="3" fill="#2a2a2a"/><rect x="104" y="102" width="28" height="16" fill="#5fd08a"/><text x="118" y="114" font-size="7" text-anchor="middle" fill="#0f1b1e">$ 24.99</text>`,
    `<rect width="400" height="220" fill="#0c1418"/><rect y="180" width="400" height="40" fill="#141f24"/>${[40,120,180,240,320].map((x, k) => `<rect x="${x-26}" y="30" width="52" height="150" rx="3" fill="#1b2a30" stroke="${k===2?'#ff7a3d':'#2c4a50'}" stroke-width="${k===2?3:1.5}"/>${[0,1,2,3,4,5,6,7].map(j => `<rect x="${x-20}" y="${40+j*17}" width="40" height="11" fill="#22363d"/><circle cx="${x+14}" cy="${45+j*17}" r="2" fill="${(j+k)%3?'#5fd08a':'#ffd166'}"><animate attributeName="opacity" values="1;.2;1" dur="${0.6+((j*k)%5)/5}s" repeatCount="indefinite"/></circle>`).join('')}`).join('')}`
  ][i];
  const who = r.who ? `<g class="spot" data-who="1" tabindex="0" role="button" aria-label="Talk to ${esc(r.who.name)}" style="cursor:pointer"><g transform="translate(${r.who.x - 55} 92) scale(1.1)">${person({ ...r.who.look, box: 1 })}</g><g transform="translate(${r.who.x + 2} 86)"><rect x="-26" y="-14" width="52" height="20" rx="10" fill="#fdf6e9"/><text y="0" font-size="11" text-anchor="middle" fill="#1e1a14" font-weight="600">Talk</text></g></g>` : '';
  return `<svg viewBox="0 0 400 220" style="width:100%;display:block;border-radius:12px">${bg}${who}${spots}</svg>`;
}
function roomLeft(i) { return Object.entries(EV).filter(([k, e]) => e.room === i && !S.found.has(k)).length; }
function tray() {
  return `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${Object.entries(EV).map(([k, e]) => S.found.has(k)
    ? `<span class="tag" style="color:var(--ink);border-color:var(--tea)">${esc(e.t)}</span>` : `<span class="tag" style="opacity:.5">?</span>`).join('')}</div>`;
}
function investigate() {
  const i = S.room, r = ROOMS[i];
  const missing = REAL.filter(k => !S.found.has(k)).map(k => EV[k].t + ' (' + ROOMS[EV[k].room].name + ')');
  HINT.set('inv', ['Every room hides something. Use the room tabs to visit all four rooms.', 'Rooms with things left show a number on their tab. Tap the glowing ? spots, and talk to people.', 'Still to find: ' + (missing.join(', ') || 'nothing, open the evidence board') + '.']);
  if (HINT.key === 'inv') HINT.steps[2] = 'Still to find: ' + (missing.join(', ') || 'nothing. Open the evidence board') + '.';
  const ready = REAL.every(k => S.found.has(k));
  root.innerHTML = `${top('Investigate')}
    <div style="display:flex;gap:6px;overflow-x:auto;margin-bottom:8px">${ROOMS.map((rm, k) => `<button class="btn ${k === i ? '' : 'alt'}" data-room="${k}" style="flex:none">${rm.name}${roomLeft(k) ? ` <span class="tag" style="margin-left:4px">${roomLeft(k)}</span>` : ''}</button>`).join('')}</div>
    <div class="panel" style="padding:8px">${scene(i)}</div>
    <div id="say" class="panel" style="margin-top:10px;min-height:96px"><span class="sub">${r.who ? 'Tap a person to question them. Tap a glowing spot to inspect it.' : 'No one works here at night. Tap a glowing spot to inspect it.'}</span></div>
    <div class="panel" style="margin-top:10px"><b>Evidence found: ${[...S.found].filter(k => REAL.includes(k)).length} of ${REAL.length}</b>${tray()}
      <div style="margin-top:12px"><button class="btn" id="toBoard" ${ready ? '' : 'disabled'}>Open the evidence board</button></div></div>`;
  root.querySelectorAll('[data-room]').forEach(b => b.onclick = () => { sfx.tap(); S.room = +b.dataset.room; investigate(); });
  root.querySelectorAll('.spot[data-k]').forEach(g => g.onclick = g.onkeydown = ev => {
    if (ev.type === 'keydown' && ev.key !== 'Enter') return;
    const k = g.dataset.k, e = EV[k];
    const fresh = !S.found.has(k); S.found.add(k);
    fresh ? sfx.good() : sfx.tap();
    investigate();
    $('#say').innerHTML = `<b>${esc(e.t)}</b>${fresh ? ' <span class="tag" style="color:var(--ok)">New evidence</span>' : ''}<p style="margin:6px 0 0">${esc(e.d)}</p>`;
  });
  const w = root.querySelector('.spot[data-who]');
  if (w) w.onclick = w.onkeydown = ev => {
    if (ev.type === 'keydown' && ev.key !== 'Enter') return;
    S.line = 0; talk();
  };
  $('#toBoard').onclick = () => { sfx.good(); S.phase = 'board'; draw(); };
}
function talk() {
  const r = ROOMS[S.room], w = r.who;
  const last = S.line >= w.lines.length - 1;
  $('#say').innerHTML = `<div class="dlg"><div class="who talk">${person(w.look)}</div><div class="bubble"><b>${esc(w.name)}</b>${esc(w.lines[S.line])}
    <div style="text-align:right;margin-top:8px"><button class="btn" id="nx" style="min-height:40px;padding:6px 14px">${last ? 'Done' : 'Go on'}</button></div></div></div>`;
  setTimeout(() => { const t = $('#say .who'); if (t) t.classList.remove('talk'); }, 1500);
  $('#nx').onclick = () => {
    sfx.tap();
    if (!last) { S.line++; return talk(); }
    if (S.room === 0 && !S.found.has('stmt')) { S.found.add('stmt'); sfx.good(); investigate(); $('#say').innerHTML = `<b>Vendor's statement</b> <span class="tag" style="color:var(--ok)">New evidence</span><p style="margin:6px 0 0">${esc(EV.stmt.d)}</p>`; }
    else $('#say').innerHTML = '<span class="sub">Tap someone else or inspect the glowing spots.</span>';
  };
}
function board() {
  const left = LINKS.filter(l => !S.links.has(l.a + l.b));
  HINT.set('board', ['Ask two questions: how did they get in, and how did the cards get out?', 'Start with the phishing email. Which card from the security room does it explain?', 'Connect: ' + left.map(l => EV[l.a].t + ' with ' + EV[l.b].t).join('; ') + '.']);
  HINT.steps[2] = 'Connect: ' + (left.map(l => EV[l.a].t + ' with ' + EV[l.b].t).join('; ') || 'all done') + '.';
  const keys = [...S.found];
  root.innerHTML = `${top('Evidence board')}
    <div class="panel" style="background:#8b5e3c;border-color:#5c3d24;padding:10px">
      <div style="background:#c9a274;border-radius:8px;padding:10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px">
      ${keys.map((k, n) => `<button data-c="${k}" style="text-align:left;background:${S.sel.includes(k) ? '#ffd166' : '#fdf6e9'};color:#1e1a14;border-radius:6px;padding:10px;min-height:84px;box-shadow:0 3px 0 rgba(0,0,0,.25);transform:rotate(${(n % 3 - 1) * 1.5}deg);outline:${S.sel.includes(k) ? '3px solid #d62839' : 'none'}"><span style="display:block;width:10px;height:10px;border-radius:50%;background:#d62839;margin:-4px auto 6px"></span><b style="font-size:14px">${esc(EV[k].t)}</b><span style="display:block;font-size:12px;margin-top:4px;color:#4a3f30">${esc(EV[k].d.slice(0, 70))}…</span></button>`).join('')}
      </div></div>
    <div class="panel" style="margin-top:10px"><b>Tap two cards that belong together.</b> <span class="sub">Deductions: ${S.links.size} of ${LINKS.length}</span>
      <ul style="margin:8px 0 0;padding-left:20px">${LINKS.filter(l => S.links.has(l.a + l.b)).map(l => `<li style="color:var(--ok)">${esc(l.t)}</li>`).join('') || '<li class="sub">None yet.</li>'}</ul>
      <div style="margin-top:12px"><button class="btn" id="toTl" ${S.links.size === LINKS.length ? '' : 'disabled'}>Build the timeline</button></div></div>`;
  root.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const k = b.dataset.c; sfx.tap();
    if (S.sel.includes(k)) S.sel = S.sel.filter(x => x !== k); else S.sel.push(k);
    if (S.sel.length === 2) {
      const [a, c] = S.sel;
      const l = LINKS.find(l => (l.a === a && l.b === c) || (l.a === c && l.b === a));
      S.sel = [];
      if (l && !S.links.has(l.a + l.b)) { S.links.add(l.a + l.b); sfx.good(); toast('Deduction: ' + l.t, 'good'); }
      else if (l) toast('You already linked those two.');
      else { S.miss++; HINT.wrong(); sfx.bad(); toast(a === 'note' || c === 'note' ? 'The staff note has no technical link to the attack.' : "Those two don't explain each other. Try another pair.", 'bad'); }
    }
    board();
  });
  $('#toTl').onclick = () => { sfx.good(); S.phase = 'timeline'; S.order = []; draw(); };
}
function timeline() {
  const next = TL[S.order.length];
  HINT.set('tl', ['It all starts outside the retailer, at the small vendor.', 'Next comes: "' + next + '".', 'The order is: ' + TL.join(', then ') + '.']);
  HINT.steps[1] = 'Next comes: "' + (next || 'done') + '".';
  if (!S.shuf) S.shuf = [2, 0, 4, 1, 3];
  root.innerHTML = `${top('Attack timeline')}
    <div class="panel"><b>Tap the events in the order they happened.</b>
      <ol style="margin:10px 0;padding-left:22px">${S.order.map(k => `<li style="color:var(--ok);margin:4px 0">${esc(TL[k])}</li>`).join('')}${S.order.length < 5 ? '<li class="sub">…</li>' : ''}</ol>
      <div style="display:grid;gap:8px">${S.shuf.filter(k => !S.order.includes(k)).map(k => `<button class="btn alt" data-t="${k}" style="text-align:left">${esc(TL[k])}</button>`).join('')}</div>
      ${S.order.length === 5 ? `<button class="btn" id="toRep" style="margin-top:12px">Write the report</button>` : ''}</div>`;
  root.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    const k = +b.dataset.t;
    if (k === S.order.length) { S.order.push(k); sfx.good(); timeline(); }
    else { S.miss++; HINT.wrong(); sfx.bad(); b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 250); toast('Not yet. Something else happened before that.', 'bad'); }
  });
  const r = $('#toRep'); if (r) r.onclick = () => { S.phase = 'report'; S.q = 0; draw(); };
}
const QS = [
  { q: 'What was the root cause?', o: ["A vendor's stolen login gave attackers a way into the network", 'An angry employee sabotaged the tills', 'Customers used weak card PINs'], a: 0, h: ['Think about the very first step on your timeline.', 'Look at the phishing email and the vendor portal login cards.', "A vendor's stolen login gave attackers a way into the network."] },
  { q: 'Which change would have helped most?', o: ['Keep vendor access walled off from payment systems', 'Buy faster checkout terminals', 'Ban staff notes in the break room'], a: 0, h: ['The vendor only needed billing, yet the login reached much more.', 'Think about where the vendor account was able to go.', 'Keep vendor access walled off from payment systems.'] },
  { q: 'What about Gary, the employee from the note?', o: ['He had nothing to do with it', 'He installed the checkout malware', 'He sent the data out'], a: 0, h: ['Was there any technical clue tying the note to the attack?', 'The note card says there is nothing technical in it.', 'He had nothing to do with it.'] }
];
function report() {
  const Q = QS[S.q];
  HINT.set('q' + S.q, Q.h);
  root.innerHTML = `${top('Final report')}
    <div class="panel"><span class="sub">Question ${S.q + 1} of ${QS.length}</span><h3 style="font-size:22px;margin:6px 0 12px">${esc(Q.q)}</h3>
    <div style="display:grid;gap:8px">${(S.ord[S.q] = S.ord[S.q] || [0, 1, 2].sort(() => Math.random() - .5)).map(k => `<button class="btn alt" data-o="${k}" style="text-align:left">${esc(Q.o[k])}</button>`).join('')}</div></div>`;
  root.querySelectorAll('[data-o]').forEach(b => b.onclick = () => {
    if (+b.dataset.o === Q.a) { sfx.good(); S.q++; S.q < QS.length ? report() : (S.phase = 'done', draw()); }
    else { S.miss++; HINT.wrong(); sfx.bad(); b.disabled = true; toast('Not quite. Check the evidence again.', 'bad'); }
  });
}
function done() {
  HINT.set('done', ['You solved it. Pick another sample from the list.', 'Use the All samples button at the top.', 'Tap All samples.']);
  const stars = 3 - (HINT.usedAnswer ? 1 : 0) - (S.miss > 4 ? 1 : 0);
  root.innerHTML = `${top('Case closed')}
    <div class="panel" style="text-align:center">${starsHTML(stars)}<h3 style="font-size:26px;margin:6px 0">Case closed: Target, 2013</h3>
    <p class="sub">${S.miss} wrong tries · ${HINT.used} hints beyond a nudge${HINT.usedAnswer ? ' · used an answer hint' : ''}</p></div>
    <div class="panel" style="margin-top:10px"><b>What really happened</b>
    <p>Attackers stole login details from Fazio Mechanical, a heating and cooling vendor, and used them to get into Target's network in late 2013. They put card-stealing malware on checkout terminals during the holiday season. About 40 million card numbers and 70 million customer records were taken.</p>
    <p>Target's malware detection raised alerts, which were reported not to have been acted on in time. Target later reached an $18.5 million settlement with 47 US states.</p>
    <p><b>Lesson:</b> a vendor should only reach the systems it needs. Keep payment systems walled off from everything else.</p>
    ${KIT.back()} <button class="btn" id="again">Play again</button></div>`;
  $('#again').onclick = () => start(root);
}
function top(phase) {
  return `<div class="top">${KIT.back()}<h2>Incident Room</h2><span class="tag">${esc(phase)}</span></div>`;
}
function brief() {
  const lines = ["Thanks for coming so fast. It's December, our busiest season, and banks say thousands of our customers' cards are being used for fraud.", 'Every card was used in one of our stores. We need to know how they got in and how the card numbers got out.', 'Start wherever you like. Our heating vendor, the security room, the store and the server room are all open to you.'];
  const look = { shirt: '#1d3557', hair: '#3a2a1a', mood: 'worried', style: 'long' };
  HINT.set('brief', ['Listen to the client, then start the investigation.', 'Tap Go on until the client finishes.', 'Tap Go on, then Start investigating.']);
  const k = S.line;
  root.innerHTML = `${top('Briefing')}
    <div class="panel" style="background:linear-gradient(#1d2a2e,#0f1b1e)"><div style="max-width:220px;margin:0 auto" class="talk">${person(look)}</div></div>
    <div class="bubble" style="margin-top:10px"><b>Ana, head of security at the retailer</b>${esc(lines[k])}
    <div style="text-align:right;margin-top:10px"><button class="btn" id="nx">${k < lines.length - 1 ? 'Go on' : 'Start investigating'}</button></div></div>`;
  setTimeout(() => { const t = root.querySelector('.talk'); if (t) t.classList.remove('talk'); }, 2200);
  $('#nx').onclick = () => { sfx.tap(); if (k < lines.length - 1) { S.line++; brief(); } else { S.phase = 'inv'; draw(); } };
}
function draw() { ({ brief, inv: investigate, board, timeline, report, done })[S.phase](); }
function start(r) {
  root = r; HINT.reset();
  S = { phase: 'brief', line: 0, room: 0, found: new Set(), links: new Set(), sel: [], order: [], miss: 0, q: 0, ord: [] };
  draw();
}
GAMES['incident-room'] = { start, stop() {} };
}
