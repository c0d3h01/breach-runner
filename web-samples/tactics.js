{
const { $, esc, toast, sfx, person, HINT, starsHTML } = KIT;
const N0 = {
  rec: { n: 'Patient records', x: 300, y: 110, goal: 1 },
  r1: { n: 'Reception PC', x: 60, y: 60 },
  r2: { n: 'Ward PC', x: 60, y: 200 },
  mri: { n: 'Scanner', x: 180, y: 40 },
  lab: { n: 'Lab PC', x: 180, y: 130 },
  adm: { n: 'Admin PC', x: 180, y: 225, patched: 1 },
  nur: { n: 'Nurse station', x: 300, y: 215 },
  bak: { n: 'Backup server', x: 390, y: 200 }
};
const E = [['r1', 'mri'], ['r1', 'lab'], ['r2', 'lab'], ['r2', 'adm'], ['mri', 'rec'], ['lab', 'rec'], ['lab', 'nur'], ['adm', 'nur'], ['nur', 'rec'], ['nur', 'bak'], ['bak', 'rec']];
const CARDS = {
  patch: { n: 'Patch', c: 1, d: 'Install the March 2017 fix. A clean machine can no longer be infected.', col: '#2fb8a3', tgt: 1 },
  iso: { n: 'Isolate', c: 1, d: 'Unplug a machine from the network. Nothing spreads in or out.', col: '#8d99ae', tgt: 1 },
  restore: { n: 'Restore', c: 2, d: 'Wipe a hit machine and restore it from backup, patched.', col: '#ffd166', tgt: 1 },
  anal: { n: 'Analyse sample', c: 2, d: 'Pull the worm apart in a safe lab. Something odd may be inside.', col: '#c77dff', once: 1 },
  kill: { n: 'Register domain', c: 1, d: 'Register the web address the worm checks. If it exists, the worm stops.', col: '#ff7a3d', needs: 'anal' }
};
const MAXT = 8;
let S, root;
const nb = k => E.filter(e => e.includes(k)).map(e => e[0] === k ? e[1] : e[0]);
function stateOf(k) { const n = S.n[k]; return n.enc ? 'enc' : n.inf ? 'inf' : 'ok'; }
function mapSVG(anim = []) {
  const col = { ok: '#2fb8a3', inf: '#ff5d6c', enc: '#7b2cbf' };
  return `<svg viewBox="0 0 450 260" style="width:100%;display:block">
    <defs><filter id="gl"><feGaussianBlur stdDeviation="3"/></filter></defs>
    <g transform="translate(10 20)"><rect width="34" height="24" rx="5" fill="#0b1416" stroke="#ff5d6c"/><text x="17" y="16" font-size="9" fill="#ff5d6c" text-anchor="middle">web</text></g>
    <path d="M44 42L${S.n.r1.x - 30} ${S.n.r1.y}" stroke="#5a1f27" stroke-width="3" stroke-dasharray="4 4"/>
    ${E.map(([a, b]) => { const A = S.n[a], B = S.n[b], cut = A.iso || B.iso; return `<path d="M${A.x} ${A.y}L${B.x} ${B.y}" stroke="${cut ? '#203236' : '#2c4a50'}" stroke-width="4" ${cut ? 'stroke-dasharray="3 6"' : ''}/>`; }).join('')}
    ${anim.map(([a, b]) => { const A = S.n[a], B = S.n[b]; return `<circle r="6" fill="#ff5d6c" filter="url(#gl)"><animateMotion dur=".8s" fill="freeze" path="M${A.x} ${A.y}L${B.x} ${B.y}"/></circle><circle r="3.5" fill="#ffd6da"><animateMotion dur=".8s" fill="freeze" path="M${A.x} ${A.y}L${B.x} ${B.y}"/></circle>`; }).join('')}
    ${Object.entries(S.n).map(([k, n]) => {
      const st = stateOf(k), sel = S.card && CARDS[S.card].tgt;
      return `<g data-n="${k}" tabindex="0" role="button" aria-label="${esc(n.n)}" style="cursor:${sel ? 'pointer' : 'default'}" transform="translate(${n.x} ${n.y})">
        ${st === 'inf' ? `<circle r="30" fill="#ff5d6c" opacity=".18"><animate attributeName="r" values="24;34;24" dur="1.2s" repeatCount="indefinite"/></circle>` : ''}
        ${sel ? `<rect x="-36" y="-26" width="72" height="44" rx="10" fill="none" stroke="#ffd166" stroke-width="2" stroke-dasharray="5 4"><animate attributeName="stroke-dashoffset" values="0;18" dur="1s" repeatCount="indefinite"/></rect>` : ''}
        <rect x="-30" y="-20" width="60" height="32" rx="7" fill="${st === 'enc' ? '#3c1361' : '#1e3338'}" stroke="${col[st]}" stroke-width="3" ${n.iso ? 'stroke-dasharray="5 3"' : ''}/>
        ${n.goal ? `<path d="M-6-6h12v12h-12z" fill="none" stroke="#fdf6e9" stroke-width="2"/><path d="M0-4v8M-4 0h8" stroke="#ff7a3d" stroke-width="2"/>` : st === 'enc' ? `<path d="M-6-2h12v10h-12z M-4-2v-4a4 4 0 0 1 8 0v4" fill="none" stroke="#e0aaff" stroke-width="2"/>` : `<rect x="-10" y="-10" width="20" height="13" rx="2" fill="${st === 'inf' ? '#ff5d6c' : '#4a90a4'}"/>${st === 'inf' ? `<text y="1" font-size="9" text-anchor="middle" fill="#fff" font-weight="700">!</text>` : ''}`}
        ${n.patched ? `<g transform="translate(22 -18)"><path d="M0-8l8 3v5c0 5-4 8-8 9-4-1-8-4-8-9v-5z" fill="#5fd08a"/><path d="M-3 0l2 2 4-4" stroke="#0f1b1e" stroke-width="1.6" fill="none"/></g>` : ''}
        <text y="28" font-size="11" fill="#e9f1ec" text-anchor="middle">${esc(n.n)}</text></g>`;
    }).join('')}
  </svg>`;
}
function setHints() {
  const recRisk = !S.n.rec.patched && !S.n.rec.iso && stateOf('rec') === 'ok';
  HINT.set('tac', []);
  HINT.steps = [
    'The worm only spreads to machines missing the March 2017 fix. Guard the patient records first, then look closer at the worm itself.',
    S.kill ? 'The worm is stopped. End the turn to finish the battle.' : recRisk ? 'Play Patch on Patient records. Then think about Analyse sample.' : S.anal ? 'Play Register domain now.' : 'Play Analyse sample. The worm hides a surprise.',
    S.kill ? 'Tap End turn.' : S.anal ? 'Play Register domain (1 point). That stops the worm everywhere.' : `This turn: ${recRisk ? 'Patch on Patient records (1 point), then ' : ''}Analyse sample (2 points). Next turn: Register domain.`
  ];
}
function bark(t) { S.bark = t; }
function render(anim) {
  setHints();
  root.innerHTML = `<div class="top">${KIT.back()}<h2>Kill Chain Tactics</h2><span class="tag">Turn ${S.turn} of ${MAXT}</span></div>
    <div class="panel" style="padding:6px">${mapSVG(anim)}</div>
    <div class="panel" style="margin-top:8px;display:flex;gap:10px;align-items:center">
      <div style="width:64px;flex:none" class="${S.talking ? 'talk' : ''}">${person({ shirt: '#c77dff', hair: '#1a1a1a', style: 'long', glasses: true })}</div>
      <div style="flex:1"><b style="font-size:13px;color:var(--mut)">Ivy, forensics</b><div>${esc(S.bark)}</div></div>
      <div style="text-align:right"><div class="sub" style="font-size:13px">Action points</div><div style="font-size:24px;color:var(--gold);letter-spacing:3px">${'◆'.repeat(S.ap)}<span style="color:#3a5056">${'◆'.repeat(Math.max(0, 3 - S.ap))}</span></div></div>
    </div>
    <div style="display:flex;gap:8px;overflow-x:auto;padding:10px 2px 4px">${Object.entries(CARDS).filter(([k, c]) => !(c.once && S[k]) && !(c.needs && !S[c.needs]) && !(k === 'kill' && S.kill)).map(([k, c]) => `
      <button data-card="${k}" ${c.c > S.ap || S.busy ? 'disabled' : ''} style="flex:none;width:132px;min-height:150px;text-align:left;border-radius:12px;padding:10px;background:${S.card === k ? '#fdf6e9' : 'var(--p2)'};color:${S.card === k ? '#1e1a14' : 'var(--ink)'};border:3px solid ${c.col};transform:${S.card === k ? 'translateY(-6px)' : 'none'};transition:transform .15s;opacity:${c.c > S.ap ? .45 : 1}">
        <span style="float:right;font-weight:700;color:${c.col}">${'◆'.repeat(c.c)}</span><b style="font-family:'Chakra Petch';font-size:17px;display:block">${c.n}</b><span style="font-size:12.5px;line-height:1.35;display:block;margin-top:4px">${c.d}</span></button>`).join('')}</div>
    <div style="display:flex;gap:8px;margin-top:6px;align-items:center;flex-wrap:wrap"><button class="btn" id="end" ${S.busy ? 'disabled' : ''}>End turn</button>
      <span class="sub">${S.card ? (CARDS[S.card].tgt ? 'Now tap a machine on the map.' : '') : 'Pick a card, then a machine. Shields mean patched.'}</span></div>
    <p class="sub" style="font-size:13px">Red: infected · purple: files locked · green shield: patched · dashed: isolated</p>`;
  root.querySelectorAll('[data-card]').forEach(b => b.onclick = () => {
    const k = b.dataset.card, c = CARDS[k]; sfx.tap();
    if (!c.tgt) return play(k, null);
    S.card = S.card === k ? null : k; render();
  });
  root.querySelectorAll('[data-n]').forEach(g => g.onclick = () => { if (S.card) play(S.card, g.dataset.n); });
  $('#end').onclick = endTurn;
  if (S.talking) setTimeout(() => { S.talking = false; const t = root.querySelector('.talk'); if (t) t.classList.remove('talk'); }, 1500);
}
function play(k, t) {
  const c = CARDS[k], n = t && S.n[t];
  if (c.c > S.ap) return;
  let ok = true;
  if (k === 'patch') {
    if (n.patched) { ok = false; toast('Already patched.'); }
    else if (stateOf(t) !== 'ok') { ok = false; HINT.wrong(); sfx.bad(); toast('Too late. A patch cannot remove a worm already inside. Try Restore or Isolate.', 'bad'); }
    else { n.patched = 1; bark(n.n + ' is patched. The worm cannot use that hole any more.'); }
  } else if (k === 'iso') {
    if (n.iso) { ok = false; toast('Already isolated.'); }
    else { n.iso = 1; bark(n.goal ? 'Records unplugged. Safe, but doctors cannot see patient files now.' : n.n + ' is cut off from the network.'); if (n.goal) S.recOff = 1; }
  } else if (k === 'restore') {
    if (stateOf(t) === 'ok') { ok = false; HINT.wrong(); toast('That machine is fine. Restore is for hit machines.'); }
    else if (S.n.bak.enc) { ok = false; toast('The backup server is locked. Nothing to restore from.', 'bad'); }
    else { n.inf = 0; n.enc = 0; n.patched = 1; bark(n.n + ' wiped, restored from backup and patched.'); }
  } else if (k === 'anal') {
    S.anal = 1; bark('Look at this! Before it spreads, the worm checks if a long nonsense web address exists. That address was never registered.');
  } else if (k === 'kill') {
    S.kill = 1; bark('Registered! The worm finds the address and quits. No new machines will be hit. This is exactly what stopped it in 2017.');
  }
  if (!ok) { S.card = null; return render(); }
  sfx.good(); S.ap -= c.c; S.card = null; S.talking = true;
  if (S.kill) return finish(true);
  render();
}
function endTurn() {
  sfx.tap(); S.card = null; S.busy = true;
  const spreads = [];
  if (!S.kill) Object.entries(S.n).forEach(([k, n]) => {
    if (stateOf(k) !== 'inf' || n.iso) return;
    nb(k).forEach(j => { const m = S.n[j]; if (!m.patched && !m.iso && stateOf(j) === 'ok' && !spreads.some(s => s[1] === j)) spreads.push([k, j]); });
  });
  if (spreads.length) sfx.alarm();
  render(spreads);
  setTimeout(() => {
    Object.values(S.n).forEach(n => { if (n.inf && !n.enc) { n.age++; if (n.age >= 2) { n.enc = 1; } } });
    spreads.forEach(([, j]) => { S.n[j].inf = 1; S.n[j].age = 0; });
    const locked = Object.values(S.n).filter(n => n.enc).length;
    S.turn++; S.ap = 3; S.busy = false; S.talking = true;
    if (S.n.rec.enc) return finish(false);
    if (S.turn > MAXT) return finish(true);
    if (!Object.values(S.n).some(n => n.inf && !n.enc && !n.iso)) return finish(true);
    bark(spreads.length ? `The worm jumped to ${spreads.map(s => S.n[s[1]].n).join(' and ')}. ${locked ? locked + ' machine' + (locked > 1 ? 's are' : ' is') + ' locked.' : ''}` : 'No new infections this turn.');
    render();
  }, spreads.length ? 900 : 100);
}
function finish(win) {
  S.busy = true;
  HINT.set('fin', ['Battle over. Try another sample from the list.', 'Use All samples at the top.', 'Tap All samples.']);
  const locked = Object.values(S.n).filter(n => n.enc).length;
  const stars = !win ? 0 : 3 - (locked > 1 ? 1 : 0) - (HINT.usedAnswer || S.recOff ? 1 : 0);
  setTimeout(() => {
    root.innerHTML = `<div class="top">${KIT.back()}<h2>Kill Chain Tactics</h2></div>
    <div class="panel" style="text-align:center">${starsHTML(stars)}<h3 style="font-size:24px;margin:6px 0">${win ? (S.kill ? 'Kill switch found. Worm stopped.' : 'Patient records held.') : 'Patient records were locked.'}</h3>
    <p class="sub">${locked} machine${locked === 1 ? '' : 's'} locked · finished on turn ${Math.min(S.turn, MAXT)}</p></div>
    <div class="panel" style="margin-top:10px"><b>What really happened: WannaCry, May 2017</b>
    <p>WannaCry spread by itself using EternalBlue, an exploit for a flaw in old Windows file sharing. Microsoft had released the fix, MS17-010, in March 2017, but many machines were never updated. On 12 May 2017 it hit more than 200,000 computers in about 150 countries. In the UK's NHS, hospitals cancelled appointments and sent ambulances elsewhere.</p>
    <p>That same day, researcher Marcus Hutchins noticed the worm checked an unregistered web address and registered it. The worm treated this as a kill switch and stopped spreading.</p>
    <p><b>Lesson:</b> install security updates quickly, and turn off old protocols like SMBv1.</p>
    ${KIT.back()} <button class="btn" id="again">Play again</button></div>`;
    $('#again').onclick = () => start(root);
  }, 700);
}
function intro() {
  HINT.set('intro', ['Read the alert, then start the battle.', 'Tap Start battle.', 'Tap Start battle.']);
  root.innerHTML = `<div class="top">${KIT.back()}<h2>Kill Chain Tactics</h2><span class="tag">12 May 2017</span></div>
    <div class="panel"><div class="dlg"><div class="who talk">${person({ shirt: '#c77dff', hair: '#1a1a1a', style: 'long', glasses: true })}</div>
    <div class="bubble"><b>Ivy, forensics</b>A worm is tearing through hospitals worldwide. It just got into our reception PC from the internet. Every turn it jumps to any neighbouring machine that is missing the March update, and two turns later it locks that machine's files. Keep the patient records safe!</div></div>
    <button class="btn" id="go" style="margin-top:12px">Start battle</button></div>`;
  setTimeout(() => { const t = root.querySelector('.talk'); if (t) t.classList.remove('talk'); }, 2500);
  $('#go').onclick = () => { sfx.good(); render(); };
}
function start(r) {
  root = r; HINT.reset();
  S = { n: JSON.parse(JSON.stringify(N0)), turn: 1, ap: 3, card: null, bark: 'The worm is on the reception PC. Your move.', busy: false };
  Object.values(S.n).forEach(n => { n.inf = 0; n.enc = 0; n.age = 0; n.iso = 0; n.patched = n.patched || 0; });
  S.n.r1.inf = 1;
  intro();
}
GAMES['kill-chain'] = { start, stop() {} };
}
