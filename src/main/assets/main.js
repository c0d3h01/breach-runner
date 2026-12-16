(() => {
  'use strict';
  const byId = (id) => document.getElementById(id);
  const canvas = byId('world');
  const context = canvas.getContext('2d');
  const profile = Profile.load(AndroidSave);
  const controls = bindControls(profile, () => run && !screens.open);
  const screens = createScreens(profile, { start, home, resume, save, resetInput: controls.reset });
  const sounds = { jump: 440, dash: 240, chip: 980, death: 85, gate: 650, win: 1200 };
  let run = null;
  let audio;
  let lastFrame = 0;

  function resize() {
    const pixelBudget = 5_000_000;
    const limit = Math.sqrt(pixelBudget / (innerWidth * innerHeight));
    const scale = Math.min(devicePixelRatio, profile.quality, limit);
    canvas.width = innerWidth * scale;
    canvas.height = innerHeight * scale;
  }

  function updateHome() {
    const scores = Object.values(profile.done);
    const total = scores.reduce((sum, record) => sum + (record.points || 0), 0);
    byId('career').textContent = scores.length + ' / ' + CASES.length + ' CLOSED · ' + total + ' PTS';
    byId('target').textContent = CASES[Profile.nextMission(CASES, profile.done)].title + '  →';
    byId('play').firstElementChild.textContent = scores.length ? 'Continue' : 'Play now';
    byId('run').classList.toggle('large', !!profile.big);
    byId('run').classList.toggle('reverse', !!profile.lefty);
  }

  function save() {
    AndroidSave.save(JSON.stringify(profile));
    updateHome();
  }

  function tone(frequency) {
    if (!profile.sfx || !audio || !frequency) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.frequency.value = frequency;
    gain.gain.value = 0.055;
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.2);
  }

  function resume() {
    screens.close();
    lastFrame = performance.now();
  }

  function home() {
    run = null;
    byId('home').hidden = false;
    byId('run').hidden = true;
    screens.close();
  }

  function start(index) {
    if (window.AudioContext) {
      audio ||= new AudioContext();
      audio.resume();
    }
    const incident = CASES[index];
    run = Engine.create(index, incident.qs.length);
    run.index = index;
    run.district = index % 4;
    run.missed = new Set();
    byId('home').hidden = true;
    byId('run').hidden = false;
    byId('mission').textContent = incident.title;
    byId('hint').hidden = index !== 0;
    resize();
    canvas.animate?.([{ opacity: 0.15 }, { opacity: 1 }], { duration: 250 });
    resume();
  }

  function pause() {
    if (run && !screens.open) screens.pause(() => start(run.index));
  }

  function terminal() {
    const number = run.pending;
    const quiz = CASES[run.index].qs[number];
    screens.question('TERMINAL ' + (number + 1), quiz, (correct) => {
      tone(correct ? 880 : 110);
      if (!correct) run.missed.add(number);
      Engine.answer(run, correct);
      screens.feedback(correct, quiz.why, correct ? 'Continue' : 'Retry', correct ? resume : terminal);
    });
  }

  function triage() {
    const { detect, noise } = CASES[run.index];
    const signal = detect[Math.floor(Math.random() * detect.length)];
    const quiz = { q: 'Which alert matches this incident?', o: [signal, ...noise], a: 0 };
    screens.question('ALERT TRIAGE', quiz, (correct) => {
      tone(correct ? 880 : 110);
      screens.feedback(correct, signal, 'Incident report', () => finish(correct));
    });
  }

  function finish(correct) {
    const result = Profile.complete(profile, CASES[run.index], run, correct);
    save();
    screens.report(run.index, run, result);
  }

  function updateHud() {
    const { collected, chips, time, deaths } = run;
    const stats = ['◆ ' + collected + '/' + chips.length, Math.floor(time) + 's', deaths + ' deaths'].join(
      ' · '
    );
    if (byId('stats').textContent !== stats) byId('stats').textContent = stats;
    byId('route').value = run.p.x / (run.exitX - run.p.w);
    if (time > 5 && !byId('hint').hidden) byId('hint').hidden = true;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!run || screens.open) return;
    const elapsed = (now - lastFrame) / 1000;
    lastFrame = now;
    const before = run.time;
    Engine.step(run, controls.read(), elapsed);
    // A fast tap must survive frames shorter than one physics tick.
    if (run.time !== before) controls.consume();
    for (const event of run.events) tone(sounds[event]);
    updateHud();
    Art.draw(context, run, canvas.width, canvas.height, now / 1000, profile);
    if (run.pending !== null) terminal();
    else if (run.won && run.index === 0) finish(null);
    else if (run.won) triage();
  }

  byId('play').onclick = () => start(Profile.nextMission(CASES, profile.done));
  byId('cases').onclick = () => screens.catalog(Object.keys(profile.done).length ? 'Easy' : 'Training');
  byId('archive').onclick = () =>
    screens.catalog(CASES.find((c) => profile.done[c.id])?.tier || 'Training', true);
  byId('settings').onclick = screens.loadout;
  byId('pause').onclick = pause;
  window.__onPause = pause;
  window.__onBack = () => {
    if (screens.open) screens.back();
    else if (run) pause();
    else return false;
    return true;
  };
  addEventListener('blur', pause);
  addEventListener('resize', resize);
  addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Escape') window.__onBack();
    if (event.code === 'Enter' && !run && !screens.open && event.target === document.body) {
      event.preventDefault();
      byId('play').click();
    }
  });
  updateHome();
  requestAnimationFrame(frame);
})();
