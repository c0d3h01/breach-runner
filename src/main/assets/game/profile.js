window.Profile = (() => {
  const robots = [
    { name: 'Patch', tint: '#56ffda' },
    { name: 'Lynx', tint: '#ff83b4' },
    { name: 'Bastion', tint: '#ffc559' },
  ];

  function load(storage) {
    const profile = {
      done: {},
      triage: { right: 0, total: 0 },
      unit: 0,
      quality: 2,
      shake: true,
      sfx: true,
      layout: 'WASD',
    };
    try {
      const saved = storage.load() || localStorage.getItem('breach_runner_save_v1');
      if (saved) Object.assign(profile, JSON.parse(saved));
    } catch {
      console.warn('Could not read saved progress');
    }
    if (!robots[profile.unit]) profile.unit = 0;
    profile.tint ||= robots[profile.unit].tint;
    return profile;
  }

  function nextMission(cases, done) {
    const next = cases.findIndex(({ id }) => !done[id]);
    // Once the campaign is complete, replay the first non-training case.
    return next < 0 ? 1 : next;
  }

  function complete(profile, incident, run, triage) {
    if (triage !== null) {
      profile.triage.total++;
      if (triage) profile.triage.right++;
    }
    const result = scoreRun(run, incident.qs.length, triage, profile.done[incident.id]);
    profile.done[incident.id] = result.best;
    return result;
  }

  return { robots, load, nextMission, complete };
})();
