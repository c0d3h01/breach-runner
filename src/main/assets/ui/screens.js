function createScreens(profile, { start, home, resume, save, resetInput }) {
  const card = document.getElementById('modalCard');
  const overlay = document.getElementById('modal');
  const tiers = ['Training', 'Easy', 'Medium', 'Advanced', 'Expert'];
  let onBack;

  function element(tag, text = '', style = '') {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = style;
    return node;
  }

  function button(label, action, style) {
    const node = element('button', label, style);
    node.onclick = action;
    return node;
  }

  function group(style, ...children) {
    const node = element('div', '', style);
    node.append(...children);
    return node;
  }

  function list(items) {
    const node = element('ul');
    node.append(...items.map((item) => element('li', item)));
    return node;
  }

  function setOpen(open) {
    overlay.hidden = !open;
    document.getElementById('home').inert = open;
    document.getElementById('run').inert = open;
  }

  function show(back, ...content) {
    resetInput();
    onBack = back;
    setOpen(true);
    card.replaceChildren(...content);
    card.scrollTop = 0;
    card.querySelector('button')?.focus({ preventScroll: true });
  }

  function close() {
    onBack = null;
    card.replaceChildren();
    setOpen(false);
  }

  function loadout() {
    const template = document.getElementById('loadout');
    show(resume, template.content.cloneNode(true), button('Done', resume, 'primary'));
    const { robots } = Profile;
    function preview() {
      card.querySelector('#name').textContent = robots[profile.unit].name.toUpperCase();
      card.querySelector('#tint').value = profile.tint;
      Art.portrait(card.querySelector('canvas').getContext('2d'), profile);
    }
    function cycle(direction) {
      profile.unit = (profile.unit + direction + robots.length) % robots.length;
      profile.tint = robots[profile.unit].tint;
      save();
      preview();
    }
    card.querySelector('#prev').onclick = () => cycle(-1);
    card.querySelector('#next').onclick = () => cycle(1);
    for (const field of card.querySelectorAll('input, select')) {
      const property = field.type === 'checkbox' ? 'checked' : 'value';
      field[property] = profile[field.id];
      field.onchange = () => {
        profile[field.id] = field.id === 'quality' ? Number(field.value) : field[property];
        save();
        preview();
      };
    }
    preview();
  }

  function playbook(incident) {
    return [
      element('h3', 'Detection'),
      list(incident.detect),
      element('h3', 'Response'),
      list(incident.respond),
      element('h3', 'Lessons'),
      list(incident.lessons),
    ];
  }

  function briefing(index, archive) {
    const incident = CASES[index];
    const back = () => catalog(incident.tier, archive);
    const details = archive
      ? playbook(incident)
      : [
          element(
            'p',
            'Hold ▶ to run, tap ▲ to jump and use Dash to cross gaps. Collect gold evidence before reaching each terminal.'
          ),
          button('Deploy', () => start(index), 'primary'),
        ];
    show(
      back,
      element('h2', incident.title),
      element('b', [incident.org, incident.year, incident.sev].join(' · ')),
      list(incident.brief),
      element('h3', 'ATT&CK study guide'),
      list(incident.techniques.map((pair) => pair.join(' · '))),
      ...details,
      button('Back', back)
    );
  }

  function catalog(tier, archive = false) {
    home();
    const header = group(
      'row',
      element('h2', archive ? 'Case files' : 'Select incident'),
      button('Back', home)
    );
    const tabs = tiers.map((name) =>
      button(name, () => catalog(name, archive), name === tier ? 'primary' : '')
    );
    const prior = tiers[tiers.indexOf(tier) - 1];
    const needed = 5 - CASES.filter((c) => c.tier === prior && profile.done[c.id]).length;
    const locked = tiers.indexOf(tier) > 1 && needed > 0;
    const missions = group('list');
    CASES.forEach((incident, index) => {
      const record = profile.done[incident.id];
      if (incident.tier !== tier || (!record && (archive || locked))) return;
      const row = button('', () => briefing(index, archive));
      const score = record ? '★'.repeat(record.stars) + ' ' + (record.points || 0) : incident.year;
      row.append(element('span', incident.org + ' · ' + incident.title), element('b', score));
      missions.append(row);
    });
    if (archive) missions.append(element('p', 'Close a case to add its response playbook here.'));
    const notice = locked
      ? element('p', 'Close ' + needed + ' more ' + prior + ' cases to unlock this tier.')
      : '';
    show(home, header, ...tabs, notice, missions);
  }

  function pause(restart) {
    show(
      resume,
      element('h2', 'Shift paused'),
      button('Resume', resume, 'primary'),
      button('Restart', restart),
      button('Exit', home)
    );
  }

  function question(title, quiz, answer) {
    const choices = quiz.o.map((label, index) => button(label, () => answer(index === quiz.a)));
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    show(null, element('b', title), element('h2', quiz.q), group('list', ...choices));
  }

  function feedback(correct, why, label, action) {
    show(
      null,
      element('h2', correct ? 'Confirmed' : 'Review signal'),
      element('p', why),
      button(label, action, 'primary')
    );
  }

  function report(index, run, result) {
    const incident = CASES[index];
    const { points, stars, best, breakdown } = result;
    const stats = [
      run.time.toFixed(1) + 's',
      run.collected + '/' + run.chips.length + ' evidence',
      run.deaths + ' deaths',
    ];
    const pointsByCategory = Object.entries(breakdown).map(([name, value]) => name + ' +' + value);
    const actions = group(
      'row',
      button('Next mission', () => start(Profile.nextMission(CASES, profile.done)), 'primary'),
      button('Cases', () => catalog(incident.tier)),
      button('Replay', () => start(index)),
      button('Home', home)
    );
    show(
      home,
      element('h2', incident.title + ' · ' + points + ' pts'),
      element('strong', '★'.repeat(stars) + ' · Best ' + best.points),
      element('p', stats.join(' · ')),
      pointsByCategory.join(' · '),
      actions,
      ...playbook(incident)
    );
  }

  return {
    loadout,
    catalog,
    pause,
    question,
    feedback,
    report,
    close,
    back: () => onBack?.(),
    get open() {
      return !overlay.hidden;
    },
  };
}
